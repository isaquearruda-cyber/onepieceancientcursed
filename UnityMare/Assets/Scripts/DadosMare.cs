using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Text;
using UnityEngine;
using UnityEngine.Networking;
using UnityEngine.Rendering;
using Object=UnityEngine.Object;

namespace Mare {
[Serializable] public class Ponto {
    public string id,nome,mar,texto;
    public float x,y,z,r,w,d,copa;
}
[Serializable] public class Catalogo { public Ponto[] portos,lista; }
[Serializable] public class Local {
    public string id,nome,estilo,chefe;
    public Ponto[] pontos,portas,habitantes,inimigos,coletas,obst,luzes;
    public Ponto eixo;
}

// Os pacotes de cada ilha e cada ator são independentes. A troca de cena
// libera as malhas da anterior antes de requisitar a nova no navegador.
public class Pacote : BinaryReader {
    public Pacote(byte[] b,int magic,bool bruto=false):base(new MemoryStream(bruto?b:Abrir(b))) {
        if(ReadInt32()!=magic) throw new InvalidDataException("Versão de conteúdo desconhecida");
    }
    static byte[] Abrir(byte[] b) {
        using(var zip=new GZipStream(new MemoryStream(b),CompressionMode.Decompress))
        using(var m=new MemoryStream()){ zip.CopyTo(m); return m.ToArray(); }
    }
    public static IEnumerator Buscar(string caminho,Action<byte[]> carregar,Action<string> erro) {
        string url=Application.streamingAssetsPath+"/"+caminho+".mare";
        if(!url.Contains("://"))url=new Uri(url).AbsoluteUri;
        using(var req=UnityWebRequest.Get(url)){
            req.timeout=55;yield return req.SendWebRequest();
            if(req.result!=UnityWebRequest.Result.Success){erro(caminho+" · "+req.error);yield break;}
            try{carregar(req.downloadHandler.data);}
            catch(Exception e){Debug.LogException(e);erro(caminho+" · "+e.Message);}
        }
    }
    public string Texto()=>Encoding.UTF8.GetString(ReadBytes(ReadInt32()));
    public Vector3 V()=>new Vector3(ReadSingle(),ReadSingle(),ReadSingle());
    public Quaternion Q()=>new Quaternion(ReadSingle(),ReadSingle(),ReadSingle(),ReadSingle());
    public Color Cor(){
        var c=new Color(ReadByte()/255f,ReadByte()/255f,ReadByte()/255f,1);return c*c;
    }
    public int[] Tri(){
        var tri=new int[ReadInt32()];
        for(int j=0;j<tri.Length;j++)tri[j]=ReadInt32();
        return tri;
    }
    public Mesh Malha(bool pele,out int[] leve) {
        int n=ReadInt32();
        var pos=new Vector3[n];var norm=new Vector3[n];var cores=new Color[n];var uv=new Vector2[n];
        var pesos=pele?new BoneWeight[n]:null;
        var repouso=pele?new Vector3[n]:null;
        var palpebras=pele?new Vector3[n]:null;
        var maos=pele?new Vector3[n]:null;
        bool podePiscar=false,podeFechar=false;
        for(int i=0;i<n;i++){
            pos[i]=V();norm[i]=V();cores[i]=Cor();uv[i]=new Vector2(ReadSingle(),0);
            if(!pele)continue;
            repouso[i]=V();palpebras[i]=Vector3.down*ReadSingle();maos[i]=V();
            podePiscar|=palpebras[i].sqrMagnitude>1e-9f;podeFechar|=maos[i].sqrMagnitude>1e-9f;
            pesos[i]=new BoneWeight{boneIndex0=ReadByte(),boneIndex1=ReadByte(),boneIndex2=ReadByte(),boneIndex3=ReadByte(),
                weight0=ReadSingle(),weight1=ReadSingle(),weight2=ReadSingle(),weight3=ReadSingle()};
        }
        var m=new Mesh{indexFormat=n>65534?IndexFormat.UInt32:IndexFormat.UInt16,vertices=pos,normals=norm,colors=cores,uv=uv,triangles=Tri()};
        leve=null;
        if(pele){
            m.boneWeights=pesos;leve=Tri();
            m.SetUVs(1,repouso);
            if(podePiscar)m.AddBlendShapeFrame("Piscar",100,palpebras,null,null);
            if(podeFechar)m.AddBlendShapeFrame("Punhos",100,maos,null,null);
        }
        m.RecalculateBounds();
        return m;
    }
    public void Conferir(){if(BaseStream.Position!=BaseStream.Length)throw new InvalidDataException("Fim do arquivo divergente");}
}

public sealed class Cenario : IDisposable {
    class Lote {
        public int tipo;
        public Mesh malha;
        public MaterialPropertyBlock cores;
        public Matrix4x4[] matrizes;
        public Bounds limites;
    }
    readonly List<Lote> lotes=new List<Lote>();
    readonly Material[] materiais=new Material[24];
    readonly Texture2D mapa;
    readonly Material particulas,folhagem;
    readonly Mesh poeira,lamparinas,vagalumes,folhas,chamines;
    readonly Plane[] planos=new Plane[6];
    readonly Mesh[] malhas;
    readonly float[] terreno;
    readonly int nx,nz;
    public readonly Local dados;
    static readonly int CorId=Shader.PropertyToID("_Tonalidade");
    public Cenario(byte[] bytes,Shader shader) {
        using(var r=new Pacote(bytes,0x49534c31)){
            dados=JsonUtility.FromJson<Local>(r.Texto());
            nx=r.ReadInt32();nz=r.ReadInt32();terreno=new float[nx*nz];
            for(int i=0;i<terreno.Length;i++)terreno[i]=r.ReadSingle();
            malhas=new Mesh[r.ReadInt32()];
            for(int i=0;i<malhas.Length;i++)malhas[i]=r.Malha(false,out _);
            for(int i=0;i<materiais.Length;i++){
                var mat=materiais[i]=new Material(shader){enableInstancing=true};
                mat.SetFloat("_Tipo",i);
            }
            var enxame=new List<Ponto>();var copas=new List<Ponto>();var fumaca=new List<Ponto>();
            var sorte=new System.Random(718);
            int total=r.ReadInt32();
            for(int k=0;k<total;k++){
                var g=malhas[r.ReadInt32()];int tipo=r.ReadInt32(),quantidade=r.ReadInt32();
                // Os blocos de instâncias também cabem nos buffers uniformes do WebGL.
                while(quantidade>0){
                    int n=Math.Min(96,quantidade);quantidade-=n;
                    var l=new Lote{tipo=tipo,malha=g,matrizes=new Matrix4x4[n],cores=new MaterialPropertyBlock()};
                    var tons=new Vector4[n];
                    for(int i=0;i<n;i++){
                        Vector3 p=r.V();Quaternion giro=r.Q();Vector3 tam=r.V();
                        if(tipo==4&&sorte.Next(9)==0&&p.y>.3f){
                            enxame.Add(new Ponto{x=p.x,y=p.y+.51f+(float)sorte.NextDouble()*1.31f,z=p.z});
                        }
                        if(tipo==2&&sorte.Next(4)==0)copas.Add(new Ponto{x=p.x,y=p.y,z=p.z});
                        if(tipo==11&&Mathf.Abs(tam.x-.456f)<.001f&&Mathf.Abs(tam.y-.24f)<.001f){
                            for(int s=0;s<10;s++)fumaca.Add(new Ponto{x=p.x,y=p.y+.14f,z=p.z});
                        }
                        l.matrizes[i]=Matrix4x4.TRS(p,giro,tam);
                        tons[i]=r.Cor();
                        Bounds b=new Bounds(l.matrizes[i].MultiplyPoint3x4(g.bounds.center),
                            Vector3.one*(Vector3.Scale(g.bounds.size,tam).magnitude+.7f));
                        if(tipo==9&&dados.eixo!=null)b=new Bounds(new Vector3(dados.eixo.x,dados.eixo.y,dados.eixo.z),Vector3.one*19);
                        if(i==0)l.limites=b;else l.limites.Encapsulate(b);
                    }
                    l.cores.SetVectorArray(CorId,tons);lotes.Add(l);
                }
            }
            r.Conferir();
            mapa=Cartografia.Pintar(dados,Altura);
            Shader.SetGlobalTexture("_Costa",mapa);
            Shader.SetGlobalTexture("_Oficina",Resources.Load<Texture2D>("Mare/Oficina"));
            Shader.SetGlobalTexture("_Bosque",Resources.Load<Texture2D>("Mare/Bosque"));
            var eixo=dados.eixo;
            Shader.SetGlobalVector("_Moinho",eixo==null?Vector4.zero:new Vector4(eixo.x,eixo.y,eixo.z,1));
            particulas=new Material(Resources.Load<Shader>("Shaders/Brisa"));
            folhagem=new Material(particulas);folhagem.SetFloat("_Destino",(float)BlendMode.OneMinusSrcAlpha);
            poeira=Cartografia.Particulas(null,dados.id.Contains("drum")||dados.id.Contains("minion"));
            lamparinas=Cartografia.Particulas(dados.luzes??Array.Empty<Ponto>(),false);
            vagalumes=Cartografia.Particulas(enxame.ToArray(),false,3);
            folhas=Cartografia.Particulas(copas.ToArray(),false,4);
            chamines=Cartografia.Particulas(fumaca.ToArray(),false,5);
        }
    }
    public float Altura(float x,float z){
        float u=Mathf.Clamp(x+129,0,nx-1),v=Mathf.Clamp(z+115,0,nz-1);
        int i=Mathf.Min(nx-2,(int)u),j=Mathf.Min(nz-2,(int)v),p=j*nx+i;
        return Mathf.Lerp(Mathf.Lerp(terreno[p],terreno[p+1],u-i),Mathf.Lerp(terreno[p+nx],terreno[p+nx+1],u-i),v-j);
    }
    public Vector3 Pos(float x,float z)=>new Vector3(x,Altura(x,z),z);
    public bool Livre(Vector3 a,float raio=.34f) {
        if(a.x< -122||a.x>76||a.z< -108||a.z>80||Altura(a.x,a.z)<.23f)return false;
        foreach(var b in dados.obst){
            float x=a.x-b.x,z=a.z-b.z;
            if(b.w>0 ? Mathf.Abs(x)<b.w+raio&&Mathf.Abs(z)<b.d+raio : x*x+z*z<(raio+b.r)*(raio+b.r))return false;
        }
        return true;
    }
    public void Mostrar(Camera cam){
        GeometryUtility.CalculateFrustumPlanes(cam,planos);
        bool leve=QualitySettings.GetQualityLevel()==0;
        var ar=new RenderParams(particulas){worldBounds=new Bounds(cam.transform.position,Vector3.one*200),shadowCastingMode=ShadowCastingMode.Off,receiveShadows=false,lightProbeUsage=LightProbeUsage.Off};
        if(!leve||dados.estilo=="neve")Graphics.RenderMesh(ar,poeira,0,Matrix4x4.identity);
        if(lamparinas.vertexCount>0)Graphics.RenderMesh(ar,lamparinas,0,Matrix4x4.identity);
        if(vagalumes.vertexCount>0&&Shader.GetGlobalVector("_MareCima").w<.86f)Graphics.RenderMesh(ar,vagalumes,0,Matrix4x4.identity);
        ar.material=folhagem;
        if(!leve&&folhas.vertexCount>0)Graphics.RenderMesh(ar,folhas,0,Matrix4x4.identity);
        if(chamines.vertexCount>0)Graphics.RenderMesh(ar,chamines,0,Matrix4x4.identity);
        foreach(var l in lotes){
            float dist=l.limites.SqrDistance(cam.transform.position);
            bool miudo=l.tipo==4||l.tipo==5||l.tipo==7||l.tipo==8;
            if(miudo&&dist>(leve?289:l.tipo==8?1849:1089))continue;
            bool sombra=!miudo&&dist<(leve?900:2500);
            if(!sombra&&!GeometryUtility.TestPlanesAABB(planos,l.limites))continue;
            var rp=new RenderParams(materiais[l.tipo]){worldBounds=l.limites,matProps=l.cores,receiveShadows=true,
                shadowCastingMode=sombra?ShadowCastingMode.On:ShadowCastingMode.Off,lightProbeUsage=LightProbeUsage.Off};
            Graphics.RenderMeshInstanced(rp,l.malha,0,l.matrizes);
        }
    }
    public void Dispose(){
        Object.Destroy(particulas);Object.Destroy(poeira);Object.Destroy(lamparinas);Object.Destroy(mapa);
        Object.Destroy(folhagem);Object.Destroy(vagalumes);Object.Destroy(folhas);Object.Destroy(chamines);
        foreach(var m in malhas) Object.Destroy(m);
        foreach(var m in materiais) Object.Destroy(m);
    }
}
}
