using System;
using System.Collections.Generic;
using UnityEngine;
using Object=UnityEngine.Object;

namespace Mare {
public class Molde : IDisposable {
    public class Clipe {
        public float duracao,contato;
        public int frames;
        public Vector3[] pos;
        public Quaternion[] rot;
    }
    public readonly struct Amostra {
        readonly Clipe clipe;
        readonly int inicio,salto;
        readonly float f;
        public Amostra(Clipe c,float ciclo,int ossos){
            clipe=c;salto=ossos;
            float a=Mathf.Clamp01(ciclo)*(c.frames-1);
            int quadro=Math.Min(c.frames-2,(int)a);
            inicio=quadro*ossos;f=a-quadro;
        }
        public void Ler(int i,out Vector3 p,out Quaternion q){
            int k=inicio+i;
            p=Vector3.LerpUnclamped(clipe.pos[k],clipe.pos[k+salto],f);
            q=Quaternion.SlerpUnclamped(clipe.rot[k],clipe.rot[k+salto],f);
        }
        public void Misturar(int i,float peso,ref Vector3 p,ref Quaternion q){
            if(peso<=0)return;
            Ler(i,out var b,out var r);
            p=Vector3.LerpUnclamped(p,b,peso);
            q=Quaternion.SlerpUnclamped(q,r,peso);
        }
    }
    public float escala;
    public int piscar,punho;
    public string[] nomes;
    public int[] pais;
    public Mesh completo,distante;
    public readonly Dictionary<string,Clipe> clips=new Dictionary<string,Clipe>();
    public Molde(byte[] arquivo,bool bruto=false){
        using(var r=new Pacote(arquivo,0x4d415232,bruto)){
            escala=r.ReadSingle();int n=r.ReadInt32();
            nomes=new string[n];pais=new int[n];var bind=new Matrix4x4[n];
            for(int j=0;j<n;j++){
                nomes[j]=r.Texto();pais[j]=r.ReadInt32();
                for(int k=0;k<16;k++)bind[j][k]=r.ReadSingle();
            }
            completo=r.Malha(true,out var tri);completo.bindposes=bind;
            piscar=completo.GetBlendShapeIndex("Piscar");punho=completo.GetBlendShapeIndex("Punhos");
            if(completo.GetIndexCount(0)>tri.Length){distante=Object.Instantiate(completo);distante.triangles=tri;distante.UploadMeshData(true);}
            completo.UploadMeshData(true);
            int qtd=r.ReadInt32();
            for(int j=0;j<qtd;j++){
                string nome=r.Texto();
                var c=new Clipe{duracao=r.ReadSingle(),contato=r.ReadSingle(),frames=r.ReadInt32()};
                c.pos=new Vector3[c.frames*n];c.rot=new Quaternion[c.frames*n];
                for(int i=0;i<c.pos.Length;i++){c.pos[i]=r.V();c.rot[i]=r.Q();}
                clips.Add(nome,c);
            }
            r.Conferir();
        }
    }
    public void Dispose(){Object.Destroy(completo);if(distante)Object.Destroy(distante);}
}
public class Ator {
    public readonly Transform raiz;
    readonly Transform[] ossos;
    readonly SkinnedMeshRenderer corpo;
    readonly MaterialPropertyBlock brilho=new MaterialPropertyBlock();
    public readonly Molde dados;
    public Vector3 origem;
    public string nome,texto;
    public float vida=100,proximo,impacto=-1,viajando,ultimoDano=-100;
    public bool hostil,chefe,armado;
    float maos,olhos;
    public Vector3 Pos {get=>raiz.position; set=>raiz.position=value;}
    float tempo,virada,inclinacao,impulso,ciclo,balanco,giro,apoioMov,velAngular;
    float anguloAnterior;
    Vector3 ultimaPos,inercia,velPano;
    Vector2 sentido=Vector2.up;
    readonly bool humano;
    readonly int pelve,torax,pescoco;
    public readonly Transform cabeca;
    Vector3 cabecaAnterior,direcaoAnterior,velAnterior;
    Vector3 franja,nuca,velFranja,velNuca;
    bool iniciouCabelo;
    float faseFios;
    static readonly int franjaId=Shader.PropertyToID("_Franja"),nucaId=Shader.PropertyToID("_Nuca");
    readonly bool[] pernas;
    static readonly int ventoId=Shader.PropertyToID("_Inercia"),panoId=Shader.PropertyToID("_Pano");
    readonly Vector2[] solo=new Vector2[2];
    readonly Quaternion[] ajuste=new Quaternion[7];
    Transform[] juntas;
    bool ajustou;
    string atual;
    public Ator(Molde molde,Material mat,Vector3 ponto,string titulo){
        dados=molde;nome=titulo;origem=ultimaPos=ponto;
        humano=molde.clips.ContainsKey("recuo");
        pelve=Array.IndexOf(molde.nomes,"Pelvis");torax=Array.IndexOf(molde.nomes,"Chest");pescoco=Array.IndexOf(molde.nomes,"Neck");
        pernas=Array.ConvertAll(molde.nomes,n=>n.StartsWith("Thigh")||n.StartsWith("Calf")||n.StartsWith("Foot")||n.StartsWith("Toe"));
        raiz=new GameObject(titulo).transform;raiz.position=ponto;raiz.localScale=new Vector3(-1,1,1)*molde.escala;
        corpo=raiz.gameObject.AddComponent<SkinnedMeshRenderer>();
        ossos=new Transform[molde.pais.Length];
        for(int i=0;i<ossos.Length;i++)ossos[i]=new GameObject(molde.nomes[i]).transform;
        for(int i=0;i<ossos.Length;i++)ossos[i].SetParent(molde.pais[i]<0?raiz:ossos[molde.pais[i]],false);
        cabeca=Junta("Head");
        corpo.bones=ossos;corpo.rootBone=raiz;corpo.sharedMaterial=mat;corpo.sharedMesh=molde.completo;
        corpo.localBounds=new Bounds(molde.completo.bounds.center,molde.completo.bounds.size+Vector3.one*3.4f);
        if(molde.clips.Count>0)Animar("repouso",0f,0f);
    }
    public void AplicarPose(float[] f,ref int i,Vector3 camera,float dt){
        raiz.SetPositionAndRotation(Quadro.V(f,ref i),Quadro.Q(f,ref i));
        raiz.localScale=Quadro.V(f,ref i);
        float dano=f[i++],punho=f[i++];
        if((int)f[i++]!=ossos.Length)throw new ArgumentException("Esqueleto incompatível");
        foreach(var junta in ossos){
            junta.SetLocalPositionAndRotation(Quadro.V(f,ref i),Quadro.Q(f,ref i));
            junta.localScale=Quadro.V(f,ref i);
        }
        float distancia=Vector3.Distance(Pos,camera);
        if(dados.distante){
            var m=distancia>17?dados.distante:dados.completo;
            if(corpo.sharedMesh!=m)corpo.sharedMesh=m;
        }
        if(cabeca){
            Cabelo(dt,distancia);
            var v=Vector3.ClampMagnitude((Pos-ultimaPos)/Mathf.Max(dt,.006f),12);
            ultimaPos=Pos;
            inercia=Vector3.SmoothDamp(inercia,v/8.7f,ref velPano,.132f,16,dt);
            float angulo=raiz.eulerAngles.y;
            giro=Mathf.Lerp(giro,Mathf.Clamp(Mathf.DeltaAngle(anguloAnterior,angulo)/Mathf.Max(dt*580,1),-1,1),1-Mathf.Exp(-dt*13));
            anguloAnterior=angulo;
            var frente=raiz.forward;
            brilho.SetVector(ventoId,new Vector4(inercia.x,inercia.y,inercia.z,giro));
            brilho.SetVector(panoId,new Vector4(frente.x,frente.z,raiz.localScale.y/.474f,origem.x*.72f+origem.z));
            if(dados.piscar>=0)corpo.SetBlendShapeWeight(dados.piscar,100*Mathf.Clamp01(1-Mathf.Abs(Mathf.Repeat(Time.time+origem.x,4.2f)-2)/.092f));
            if(dados.punho>=0)corpo.SetBlendShapeWeight(dados.punho,100*punho);
        }
        brilho.SetFloat("_Dano",dano);corpo.SetPropertyBlock(brilho);
    }
    public Transform Junta(string id) {
        int n=Array.IndexOf(dados.nomes,id);
        return n<0?null:ossos[n];
    }
    // Duas respostas à aceleração da cabeça. A nuca leva mais tempo para
    // acompanhar a virada. A integração em subpassos evita explosões a 15 Hz.
    static void Mola(ref Vector3 x,ref Vector3 v,Vector3 destino,float k,float atrito,float dt){
        v+=((destino-x)*k-atrito*v)*dt;
        x+=v*dt;
    }
    void Cabelo(float dt,float distancia){
        if(!cabeca||dt<=0||distancia>23){iniciouCabelo=false;return;}
        var ponto=cabeca.position;
        var olhar=cabeca.forward;
        var escala=Mathf.Max(.2f,raiz.localScale.y/.474f);
        if(!iniciouCabelo||(ponto-cabecaAnterior).sqrMagnitude>9){
            cabecaAnterior=ponto;direcaoAnterior=olhar;
            velAnterior=velFranja=velNuca=franja=nuca=Vector3.zero;
            iniciouCabelo=true;
        }
        float inv=1/Mathf.Max(dt,.004f);
        var v=Vector3.ClampMagnitude((ponto-cabecaAnterior)*(inv/escala),13);
        var aceleracao=Vector3.ClampMagnitude((v-velAnterior)*inv,65);
        var virar=Vector3.ClampMagnitude((olhar-direcaoAnterior)*inv,13);
        cabecaAnterior=ponto;direcaoAnterior=olhar;velAnterior=v;
        float tempo=Time.time;
        float onda=.69f*Mathf.Sin(ponto.x*.44f+ponto.z*.313f-1.67f*tempo)+.31f*Mathf.Sin(ponto.x*.762f-ponto.z*.517f-3.02f*tempo);
        Vector3 vento=new Vector3(1.02f+.92f*onda,.22f*onda,.34f+.28f*onda);
        var alvo=vento-.46f*v-.038f*aceleracao;
        var a=Vector3.ClampMagnitude((alvo-.33f*virar)*.0083f,.048f);
        var b=Vector3.ClampMagnitude((alvo+.45f*virar)*.018f,.106f);
        int n=Mathf.Max(1,Mathf.CeilToInt(dt*120));
        for(int i=0;i<n;i++){
            Mola(ref franja,ref velFranja,a,282,19,dt/n);
            Mola(ref nuca,ref velNuca,b,108,11,dt/n);
        }
        faseFios=Mathf.Repeat(faseFios+dt*(4.82f+.46f*v.magnitude),2*Mathf.PI);
        brilho.SetVector(franjaId,new Vector4(franja.x,franja.y,franja.z,faseFios));
        brilho.SetVector(nucaId,new Vector4(nuca.x,nuca.y,nuca.z,onda));
    }
    public void Olhar(Vector3 d,float dt){
        d.y=0;
        if(dt<=0||d.sqrMagnitude<.001f){velAngular=0;return;}
        float angulo=raiz.eulerAngles.y,alvo=Mathf.Atan2(d.x,d.z)*Mathf.Rad2Deg;
        float nova=Mathf.SmoothDampAngle(angulo,alvo,ref velAngular,humano?.074f:.11f,1360,dt);
        raiz.rotation=Quaternion.Euler(0,nova,0);
    }
    // Duas articulações por perna. Restaurar a pose antes de amostrar o próximo quadro
    // impede que a correção da inclinação se acumule na animação.
    public void Apoiar(Cenario mapa,float dt,bool chao,Vector3 vel,Vector3 anterior){
        if(juntas==null)juntas=new[]{Junta("ThighL"),Junta("CalfL"),Junta("FootL"),Junta("ThighR"),Junta("CalfR"),Junta("FootR"),Junta("Spine")};
        for(int j=0;j<juntas.Length;j++){
            if(!juntas[j])return;
            ajuste[j]=juntas[j].localRotation;
        }
        ajustou=true;
        Vector3 aceleracao=(vel-anterior)/Mathf.Max(dt,.009f);
        float peso=1-Mathf.Exp(-12*dt);
        inclinacao=Mathf.Lerp(inclinacao,chao?Mathf.Clamp(Vector3.Dot(aceleracao,raiz.right)*-.15f,-9,9):0,peso);
        impulso=Mathf.Lerp(impulso,chao?Mathf.Clamp(Vector3.Dot(aceleracao,raiz.forward)*.083f,-5,8):0,peso);
        juntas[6].rotation=Quaternion.AngleAxis(inclinacao,raiz.forward)*Quaternion.AngleAxis(impulso,raiz.right)*juntas[6].rotation;
        for(int j=0;j<2;j++){
            var coxa=juntas[j*3];var joelho=juntas[j*3+1];var pe=juntas[j*3+2];
            Vector3 p=pe.position;
            float escala=raiz.localScale.y/.474f;
            float v=mapa.Altura(p.x,p.z)-Pos.y;
            Vector3 frente=p+raiz.forward*.19f*escala;
            float angulo=Mathf.Atan2(mapa.Altura(frente.x,frente.z)-v-Pos.y,.19f*escala)*Mathf.Rad2Deg;
            float apoio=1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(.14f,.34f,(p.y-Pos.y)/escala));
            Vector2 alvo=new Vector2(Mathf.Clamp(v,-.119f*escala,.129f*escala),Mathf.Clamp(angulo,-19,19));
            solo[j]=Vector2.Lerp(solo[j],chao?alvo*apoio:Vector2.zero,1-Mathf.Exp(-dt*24));
            if(!chao||Mathf.Abs(solo[j].x)<.0005f)continue;
            Vector3 destino=p+Vector3.up*solo[j].x;
            Vector3 d=destino-coxa.position;
            float a=(joelho.position-coxa.position).magnitude,b=(pe.position-joelho.position).magnitude;
            if(a*b<.00001f||d.sqrMagnitude<.001f)continue;
            float l=Mathf.Clamp(d.magnitude,Mathf.Abs(a-b)+.0001f,a+b-.0001f);
            float x=(a*a-b*b+l*l)/(2*l);
            Vector3 joelhoNovo=d.normalized*x+Vector3.ProjectOnPlane(raiz.forward,d).normalized*Mathf.Sqrt(Mathf.Max(0,a*a-x*x));
            var rot=pe.rotation;
            coxa.rotation=Quaternion.FromToRotation(joelho.position-coxa.position,joelhoNovo)*coxa.rotation;
            joelho.rotation=Quaternion.FromToRotation(pe.position-joelho.position,destino-joelho.position)*joelho.rotation;
            pe.rotation=Quaternion.AngleAxis(-solo[j].y,raiz.right)*rot;
        }
    }
    public void Animar(string nomeClipe,float dt,float distancia,float passo=1,float fase=-1,float pouso=-1){
        if(ajustou){for(int j=0;j<juntas.Length;j++)juntas[j].localRotation=ajuste[j];ajustou=false;}
        if(atual!=nomeClipe){
            bool transicao=(atual=="passo"||atual=="corrida")&&(nomeClipe=="corrida"||nomeClipe=="passo");
            tempo=transicao?tempo*dados.clips[nomeClipe].duracao/dados.clips[atual].duracao:0;
            atual=nomeClipe;
        }
        var clip=dados.clips[nomeClipe];
        tempo+=dt*passo;
        var principal=new Molde.Amostra(clip,fase>=0?fase:Mathf.Repeat(tempo/clip.duracao,1),ossos.Length);
        bool andar=humano&&(nomeClipe=="passo"||nomeClipe=="corrida"||nomeClipe=="repouso");
        bool noAr=nomeClipe=="salto"||nomeClipe=="esquiva";
        float peso=dt<=0?1:1-Mathf.Exp(-dt*(fase>=0?46:andar?33:24));
        Molde.Amostra baseMov=default,frente=default,lado=default,pique=default,aterrissagem=default;
        float corrida=0,lateral=0,chegada=0;
        if(humano){
            // Usar o deslocamento real elimina a marcha no lugar contra um obstáculo.
            Vector3 v=dt>0?Vector3.ClampMagnitude((Pos-ultimaPos)/dt,12):Vector3.zero;
            ultimaPos=Pos;
            float angulo=raiz.eulerAngles.y;
            float curva=dt>0?Mathf.Clamp(Mathf.DeltaAngle(anguloAnterior,angulo)/(dt*580),-1,1):0;
            anguloAnterior=angulo;
            giro=Mathf.Lerp(giro,curva,1-Mathf.Exp(-dt*13));
            if(dt>0)inercia=Vector3.SmoothDamp(inercia,v/8.7f,ref velPano,.132f,16,dt);
            var fwd=raiz.forward;
            brilho.SetVector(ventoId,new Vector4(inercia.x,inercia.y,inercia.z,giro));
            brilho.SetVector(panoId,new Vector4(fwd.x,fwd.z,raiz.localScale.y/.474f,origem.x*.72f+origem.z));
            v.y=0;
            float rapidez=v.magnitude;
            if(rapidez>.06f){
                Vector2 local=new Vector2(Vector3.Dot(v,raiz.right),Vector3.Dot(v,fwd))/rapidez;
                sentido=Vector2.Lerp(sentido,local,1-Mathf.Exp(-dt*21));
            }
            lateral=Mathf.Abs(sentido.x)/(Mathf.Abs(sentido.x)+Mathf.Abs(sentido.y)+.0001f);
            var marcha=dados.clips["passo"];
            var correr=dados.clips["corrida"];
            corrida=Mathf.SmoothStep(0,1,Mathf.InverseLerp(4.05f,8.53f,rapidez))*Mathf.Clamp01(sentido.y*1.8f);
            float passoMetros=Mathf.Lerp(4.36f*marcha.duracao,8.7f*correr.duracao,corrida);
            float intensidade=Mathf.Clamp01(Mathf.Sqrt(rapidez/3.32f));
            if(!noAr)ciclo=Mathf.Repeat(ciclo+dt*rapidez/(passoMetros*Mathf.Max(.31f,intensidade)),1);
            apoioMov=Mathf.Lerp(apoioMov,intensidade,1-Mathf.Exp(-dt*20));
            balanco=Mathf.Repeat(balanco+dt*passo*(andar&&rapidez>.2f?1.2f:1f),2.24f);
            baseMov=new Molde.Amostra(dados.clips["repouso"],balanco/2.24f,ossos.Length);
            frente=new Molde.Amostra(sentido.y<0?dados.clips["recuo"]:marcha,ciclo,ossos.Length);
            lado=new Molde.Amostra(dados.clips[sentido.x<0?"esquerda":"lateral"],ciclo,ossos.Length);
            pique=new Molde.Amostra(correr,ciclo,ossos.Length);
            if(andar&&pouso>=0&&pouso<.28f){
                chegada=Mathf.Sin(pouso/.28f*Mathf.PI)*(.92f-.52f*apoioMov);
                aterrissagem=new Molde.Amostra(dados.clips["pouso"],pouso/.28f,ossos.Length);
            }
        }
        if(dados.distante){
            if(distancia>16&&corpo.sharedMesh!=dados.distante)corpo.sharedMesh=dados.distante;
            if(distancia<13&&corpo.sharedMesh!=dados.completo)corpo.sharedMesh=dados.completo;
        }
        corpo.shadowCastingMode=distancia>32?UnityEngine.Rendering.ShadowCastingMode.Off:UnityEngine.Rendering.ShadowCastingMode.On;
        for(int i=0;i<ossos.Length;i++){
            principal.Ler(i,out var pos,out var q);
            if(humano&&!noAr){
                // A passada segue a mesma fase ao trocar de ritmo ou circular o alvo.
                // A guarda e os socos não congelam os pés de quem continua andando.
                bool inferior=pernas[i]||i==pelve;
                if(andar||inferior&&apoioMov>.01f&&nomeClipe!="chute"){
                    frente.Ler(i,out var desloc,out var rot);
                    lado.Misturar(i,lateral,ref desloc,ref rot);
                    pique.Misturar(i,corrida,ref desloc,ref rot);
                    if(andar)baseMov.Misturar(i,1-apoioMov,ref desloc,ref rot);
                    float w=andar?1:apoioMov*(i==pelve?.47f:.9f);
                    pos=Vector3.Lerp(pos,desloc,w);q=Quaternion.Slerp(q,rot,w);
                    if(chegada>0&&(inferior||i==torax))aterrissagem.Misturar(i,chegada,ref pos,ref q);
                }
                if(andar&&i==torax)q*=Quaternion.Euler(1.45f*Mathf.Sin(Time.time*2.68f+origem.z),-9*giro,-7*giro);
                if(andar&&i==pescoco)q*=Quaternion.Euler(-.83f*Mathf.Sin(Time.time*2.68f+origem.z),-12*giro,4*giro);
            }
            var o=ossos[i];
            o.SetLocalPositionAndRotation(Vector3.Lerp(o.localPosition,pos,peso),Quaternion.Slerp(o.localRotation,q,peso));
        }
        if(dados.piscar>=0){
            float relogio=Mathf.Repeat(Time.time+.13f*origem.x+.28f*origem.z,4.13f);
            float fechar=distancia>13?0:Mathf.Clamp01(1-Mathf.Abs(relogio-1.34f)*11);
            if(fechar!=olhos){olhos=fechar;corpo.SetBlendShapeWeight(dados.piscar,100*fechar);}
        }
        if(dados.punho>=0){
            float fechar=armado||nomeClipe=="guarda"||nomeClipe=="pesado"||nomeClipe=="ataque"||nomeClipe=="direita"||nomeClipe=="gancho"||nomeClipe=="chute"?100:nomeClipe=="corrida"?46:0;
            float proximo=armado?100:Mathf.MoveTowards(maos,fechar,dt*1240);
            if(proximo!=maos){maos=proximo;corpo.SetBlendShapeWeight(dados.punho,maos);}
        }
        if(humano||Time.time-ultimoDano<.27f||virada>0){
            if(humano)Cabelo(dt,distancia);
            virada=Mathf.Clamp01(1-(Time.time-ultimoDano)*6);
            brilho.SetFloat("_Dano",virada);corpo.SetPropertyBlock(brilho);
        }
    }
}
}
