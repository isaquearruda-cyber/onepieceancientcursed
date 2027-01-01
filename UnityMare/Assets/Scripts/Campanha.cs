// A campanha controla o relógio, a ficha, os encontros e a física. O WebGL
// recebe somente geometria e poses. Nenhum dado de conta atravessa esta API.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace Mare {
static class Quadro {
    public static Vector3 V(float[] b,ref int i)=>new Vector3(b[i++],b[i++],b[i++]);
    public static Quaternion Q(float[] b,ref int i)=>new Quaternion(b[i++],b[i++],b[i++],b[i++]);
}
public partial class Ilha {
#if UNITY_WEBGL && !UNITY_EDITOR
    [DllImport("__Internal")] static extern int MarePorto(string id);
    [DllImport("__Internal")] static extern int MareLer(int id,IntPtr destino,int tamanho);
    [DllImport("__Internal")] static extern void MareEstado(string msg);
#else
    static int MarePorto(string id)=>0;
    static int MareLer(int id,IntPtr destino,int tamanho)=>0;
    static void MareEstado(string msg){}
#endif
    bool campanha,primeiraImagem;
    float[] quadro;
    GCHandle memoria;
    Material objetos;
    int efeitoAnterior;
    readonly MaterialPropertyBlock pigmento=new MaterialPropertyBlock();
    class Elemento {
        public Ator ator;
        public Mesh mesh;
        public int visto;
        public void Liberar(){
            if(ator!=null){UnityEngine.Object.Destroy(ator.raiz.gameObject);ator.dados.Dispose();}
            if(mesh)UnityEngine.Object.Destroy(mesh);
        }
    }
    readonly Dictionary<int,Elemento> elementos=new Dictionary<int,Elemento>();
    readonly List<int> fora=new List<int>();
    bool IniciarCampanha(){
        foreach(var p in portos){
            int modo=MarePorto(p.id);
            if(modo==0)return false;
            campanha=true;
            if(modo!=1)continue;
#if UNITY_WEBGL && !UNITY_EDITOR
            WebGLInput.captureAllKeyboardInput=false;
#endif
            alvo=p.id;
            quadro=new float[131072];
            memoria=GCHandle.Alloc(quadro,GCHandleType.Pinned);
            objetos=new Material(cel);
            Shader.SetGlobalVector(golpeId,new Vector4(0,0,1,0));
            StartCoroutine(CarregarCampanha());
            return true;
        }
        if(campanha)MareEstado("Porto desconhecido");
        return campanha;
    }
    IEnumerator CarregarCampanha(){
        yield return Pacote.Buscar("Ilhas/"+alvo,b=>mundo=new Cenario(b,cel),Falha);
        if(erro){MareEstado(etapa);yield break;}
        DefinirLuz();pronto=true;MareEstado("carregado");
    }
    Elemento Obter(int chave,Vector3 centro){
        if(elementos.TryGetValue(chave,out var e))return e;
        int bytes=MareLer(chave,IntPtr.Zero,0);
        if(bytes<=0||bytes>32*1024*1024)throw new ArgumentException("Malha inválida "+chave+" / "+bytes);
        byte[] dados=new byte[bytes];
        var local=GCHandle.Alloc(dados,GCHandleType.Pinned);
        try{if(MareLer(chave,local.AddrOfPinnedObject(),bytes)!=bytes)throw new ArgumentException("Pacote incompleto");}
        finally{local.Free();}
        e=new Elemento();
        if(chave>0)e.ator=new Ator(new Molde(dados,true),personagens,centro,"Tripulante");
        else using(var r=new Pacote(dados,0x4d415230,true)){
            e.mesh=r.Malha(false,out _);r.Conferir();e.mesh.UploadMeshData(true);
        }
        elementos.Add(chave,e);
        return e;
    }
    void ExibirCampanha(){
        try{
            int bytes=MareLer(0,memoria.AddrOfPinnedObject(),quadro.Length*4);
            if(bytes==0)return;
            if(bytes>quadro.Length*4||bytes<104)throw new ArgumentException("Quadro inválido");
            var b=quadro;
            int i=0;
            bool exterior=b[i++]==1;
            float relogio=b[i++];int qualidade=(int)b[i++];
            if(qualidade!=nivel)Qualidade(qualidade);
            if(Mathf.Abs(horaLuz-relogio)>.025f){horaLuz=relogio;DefinirLuz();}
            var centro=Quadro.V(b,ref i);
            var olho=Quadro.V(b,ref i);
            var rumo=Quadro.V(b,ref i);
            transform.SetPositionAndRotation(olho,Quaternion.LookRotation(rumo));
            cam.fieldOfView=b[i++];cam.aspect=b[i++];
            // Mesmas coordenadas da colisão e das placas DOM. O eixo óptico do
            // navegador é -Z, portanto a projeção precisa inverter a horizontal.
            cam.ResetProjectionMatrix();
            var matriz=cam.projectionMatrix;matriz.m00*=-1;cam.projectionMatrix=matriz;
            float retratoEm=b[i++];
            if(retratoEm>0&&nivel>0&&SystemInfo.supportedRenderTargetCount>1){
                profundidade.gaussianStart.Override(retratoEm+.45f);
                profundidade.gaussianEnd.Override(retratoEm+2.6f);
                profundidade.mode.value=DepthOfFieldMode.Gaussian;
            }else profundidade.mode.value=DepthOfFieldMode.Off;
            horizonte.position=olho;
            if(oceano.gameObject.activeSelf!=exterior)oceano.gameObject.SetActive(exterior);
            Shader.SetGlobalVector("_MareVento",new Vector4(centro.x,centro.y,centro.z,1));
            Shader.SetGlobalVector(perigoId,new Vector4(b[i++],b[i++],b[i++],b[i++]));
            int efeito=(int)b[i++];
            var impacto=Quadro.V(b,ref i);
            var vetor=Quadro.V(b,ref i);
            if(efeito!=efeitoAnterior){efeitoAnterior=efeito;faiscas.Emitir(impacto,vetor,1,false);}
            int n=0;
            while(i<bytes/4){
                int chave=(int)b[i++];
                var e=Obter(chave,centro);e.visto=Time.frameCount;
                if(e.ator!=null){
                    var a=e.ator;
                    if(!a.raiz.gameObject.activeSelf)a.raiz.gameObject.SetActive(true);
                    a.AplicarPose(b,ref i,olho,dt);
                    if(n<sombras.Length){
                        float raio=Mathf.Clamp(a.raiz.localScale.y*1.62f,.25f,1.6f);
                        sombras[n++]=new Vector4(a.Pos.x,a.Pos.z,1/(raio*raio),1);
                    }
                }else{
                    Matrix4x4 m=default;
                    for(int k=0;k<16;k++)m[k]=b[i++];
                    pigmento.SetColor("_Tonalidade",new Color(b[i++],b[i++],b[i++],1));
                    Graphics.RenderMesh(new RenderParams(objetos){matProps=pigmento,receiveShadows=true,shadowCastingMode=ShadowCastingMode.On},e.mesh,0,m);
                }
            }
            foreach(var par in elementos){
                int idade=Time.frameCount-par.Value.visto;
                if(idade==1&&par.Value.ator!=null)par.Value.ator.raiz.gameObject.SetActive(false);
                if(idade>180)fora.Add(par.Key);
            }
            foreach(int k in fora){elementos[k].Liberar();elementos.Remove(k);}
            fora.Clear();
            while(n<sombras.Length)sombras[n++]=Vector4.zero;
            Shader.SetGlobalVectorArray(sombrasId,sombras);
            if(exterior)mundo.Mostrar(cam);
            faiscas.Renderizar(cam);
            if(!primeiraImagem){primeiraImagem=true;MareEstado("visivel");}
        }catch(Exception e){pronto=false;Debug.LogException(e);MareEstado(e.Message);}
    }
    void LiberarCampanha(){
        if(memoria.IsAllocated)memoria.Free();
        foreach(var e in elementos.Values)e.Liberar();
        elementos.Clear();
        if(objetos)Destroy(objetos);
    }
}
}
