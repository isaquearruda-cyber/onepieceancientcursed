using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace Mare {
[RequireComponent(typeof(Camera))]
public partial class Ilha : MonoBehaviour {
    Camera cam;
    Light sol;
    Material personagens,agua,ceu,vento,tecido;
    Manto manto;
    Texture2D folhas;
    Ator foco;
    Impacto faiscas;
    float tempoDuelo,pousou=-10;
    float horaLuz=15.5f;
    Volume ambiente;
    DepthOfField profundidade;
    bool retrato;
    Vector3 vistaAnterior;
    float proximidade;
    Vector3 abalo;
    float ladoCamera=1;
    static readonly int perigoId=Shader.PropertyToID("_Perigo"),golpeId=Shader.PropertyToID("_SentidoGolpe");
    float oscilacao,passada,passoVertical,alvoYaw=180,alvoPitch=6,alvoZoom=5.15f;
    bool exibirManto=true,comparar;
    TrailRenderer rastro;
    float pedidoAte;
    bool proximoForte;
    Transform horizonte,oceano;
    readonly Vector4[] sombras=new Vector4[8];
    bool toqueAtivo,teste;
    int nivel;
    float balanco;
    static readonly int sombrasId=Shader.PropertyToID("_SombrasAtores");
    Shader cel;
    Cenario mundo;
    readonly Dictionary<string,Molde> modelos=new Dictionary<string,Molde>();
    readonly List<Ator> atores=new List<Ator>();
    readonly List<Vector3> descobertos=new List<Vector3>();
    Ponto[] portos,linhagens;
    Ator eu,perto;
    Vector3 vel,suave,direcao,desvio;
    float yaw=180,pitch=13,zoom=5.7f,vertical,salto,distCam,energia=100,inicio=-10,esquiva=-10,travado,fimMensagem,hora=15.5f;
    int sequencia,porto;
    bool pronto,menuAberto,erro,acertou,querCorrer,defesa,exausto;
    bool menu {
        get=>menuAberto;
        set{
            menuAberto=value;
            guardaTela=false;
#if UNITY_WEBGL && !UNITY_EDITOR
            proximaUI=0;
#endif
            Time.timeScale=value?0:1;
            toque=-1;analogico=Vector2.zero;
        }
    }
    string etapa="Preparando o porto",aviso,acao,visual="kael",alvo="east-foosha";
    string[] combo={"ataque","direita","gancho","chute"};
    float dt=>Mathf.Clamp(Time.deltaTime,0,.095f);
    Vector3 pos=>eu.Pos;
    void Start(){
        cam=GetComponent<Camera>();cam.farClipPlane=520;cam.nearClipPlane=.064f;
        sol=FindFirstObjectByType<Light>();
        cel=Resources.Load<Shader>("Shaders/Cel");
        vento=new Material(Resources.Load<Shader>("Shaders/Rastro"));
        folhas=new Texture2D(256,256,TextureFormat.RGBA32,true,true){filterMode=FilterMode.Trilinear,wrapMode=TextureWrapMode.Clamp,name="Ramos"};
        folhas.SetPixelData(Resources.Load<TextAsset>("Mare/Folhas").bytes,0);
        folhas.Apply(true,true);Shader.SetGlobalTexture("_Folhas",folhas);
        tecido=new Material(cel);tecido.SetFloat("_Tipo",18);
        faiscas=new Impacto(vento);
        personagens=new Material(cel);personagens.SetFloat("_Tipo",6);
        personagens.SetColor("_Tonalidade",Color.white);
        var mar=Resources.Load<Shader>("Shaders/Mar");
        agua=new Material(mar);ceu=new Material(mar);ceu.SetFloat("_Ceu",1);
        horizonte=Superficie(true,ceu);
        oceano=Superficie(false,agua);
        toqueAtivo=Application.isMobilePlatform;
        Application.targetFrameRate=60;
        nivel=QualitySettings.GetQualityLevel();
        Acabamento();
        RenderSettings.ambientMode=AmbientMode.Trilight;
        RenderSettings.fog=true;RenderSettings.fogMode=FogMode.ExponentialSquared;
        RenderSettings.fogDensity=.00875f;
        portos=JsonUtility.FromJson<Catalogo>(Resources.Load<TextAsset>("Mare/Portos").text).portos;
        linhagens=JsonUtility.FromJson<Catalogo>(Resources.Load<TextAsset>("Mare/Linhagens").text).lista;
        // Somente os identificadores conhecidos podem selecionar recursos.
        string url=Application.absoluteURL;
        teste=url.Contains("teste=1");
        if(url.Contains("leve=1")||toqueAtivo)Qualidade(0);
        int separador=url.IndexOf('?');
        var parametros=(separador<0?"":url.Substring(separador+1)).Split('#')[0].Split('&');
        foreach(var param in parametros){
            foreach(var p in portos)if(param=="ilha="+p.id)alvo=p.id;
            foreach(var p in linhagens)if(param=="raca="+p.id)visual="raca-"+p.id;
            if(param=="arma=katana")visual="espadachim";
            if(param=="manto=0")exibirManto=false;
            if(param=="retrato=1")retrato=true;
            if(param=="visual=rio"||param=="visual=atlas"||param=="visual=espadachim")visual=param.Substring(7);
            if(param=="hora=noite")horaLuz=hora=22;
            if(param=="hora=poente")horaLuz=hora=17.87f;
            if(param=="hora=manha")horaLuz=hora=8;
        }
        if(!IniciarCampanha())StartCoroutine(Carregar());
    }
    void Qualidade(int indice){
        nivel=indice;QualitySettings.SetQualityLevel(indice,true);
        var dados=GetComponent<UnityEngine.Rendering.Universal.UniversalAdditionalCameraData>();
        dados.renderPostProcessing=indice>0;
        dados.antialiasing=indice>0?UnityEngine.Rendering.Universal.AntialiasingMode.FastApproximateAntialiasing:UnityEngine.Rendering.Universal.AntialiasingMode.None;
        Shader.SetGlobalFloat("_Detalhes",indice>0?1:0);
        if(teste)Debug.Log("MARE_QUALIDADE "+nivel);
    }
    void Acabamento(){
        ambiente=gameObject.AddComponent<Volume>();ambiente.isGlobal=true;ambiente.priority=10;
        var brilho=ambiente.profile.Add<UnityEngine.Rendering.Universal.Bloom>();
        brilho.threshold.Override(.84f);brilho.intensity.Override(.26f);
        brilho.scatter.Override(.61f);brilho.highQualityFiltering.Override(false);
        var vinheta=ambiente.profile.Add<UnityEngine.Rendering.Universal.Vignette>();
        vinheta.intensity.Override(.169f);vinheta.smoothness.Override(.39f);
        var cor=ambiente.profile.Add<UnityEngine.Rendering.Universal.ColorAdjustments>();
        cor.contrast.Override(7);cor.saturation.Override(4);
        profundidade=ambiente.profile.Add<DepthOfField>();
        profundidade.mode.Override(DepthOfFieldMode.Off);
        profundidade.gaussianMaxRadius.Override(1.42f);
        Qualidade(nivel);
    }
    void Retrato(bool ligar,bool imediato=false){
        if(ligar){
            vistaAnterior=new Vector3(alvoYaw,alvoPitch,alvoZoom);
            alvoYaw=eu.raiz.eulerAngles.y+163;
            alvoZoom=1.16f;alvoPitch=2.5f;
            foco=null;tempoDuelo=0;
        }else{
            alvoYaw=vistaAnterior.x;alvoPitch=vistaAnterior.y;alvoZoom=vistaAnterior.z;
        }
        retrato=ligar;
        if(imediato){
            yaw=alvoYaw;pitch=alvoPitch;distCam=zoom=alvoZoom;
            proximidade=ligar?1:0;
        }
        if(teste)Debug.Log("MARE_RETRATO "+retrato);
    }
    Transform Superficie(bool fundo,Material m){
        // Uma caixa e um plano sem componentes de física. O shader calcula a direção do céu por pixel.
        var go=new GameObject(fundo?"Horizonte":"Oceano");
        var mesh=new Mesh{name=go.name};
        float s=fundo?296:310;
        var v=new Vector3[fundo?8:4];
        for(int i=0;i<v.Length;i++)v[i]=new Vector3((i&1)==0?-s:s,fundo?(i<4?-s:s):0,(i&2)==0?-s:s);
        mesh.vertices=v;
        mesh.triangles=fundo?new[]{0,1,2,2,1,3, 4,6,5,5,6,7, 0,2,4,4,2,6, 1,5,3,3,5,7, 0,4,1,1,4,5, 2,3,6,6,3,7}:new[]{0,2,1,1,2,3};
        go.AddComponent<MeshFilter>().sharedMesh=mesh;
        var mr=go.AddComponent<MeshRenderer>();mr.sharedMaterial=m;
        mr.shadowCastingMode=ShadowCastingMode.Off;mr.receiveShadows=false;
        return go.transform;
    }
    void SombraLocal(){
        int n=0;
        foreach(var a in atores){
            if(a.vida<=0||a.viajando>0||(a.Pos-pos).sqrMagnitude>324)continue;
            float raio=a.chefe?1.83f:a.hostil?.94f:Mathf.Clamp(.84f*a.raiz.localScale.y/.474f,.24f,1.56f);
            sombras[n++]=new Vector4(a.Pos.x,a.Pos.z,1/(raio*raio),a==eu?1/(1+salto*1.7f):1);
            if(n==sombras.Length)break;
        }
        while(n<sombras.Length)sombras[n++]=Vector4.zero;
        Shader.SetGlobalVectorArray(sombrasId,sombras);
    }
    void Falha(string msg){erro=true;etapa=msg;Debug.LogError(msg);}
    IEnumerator Carregar(){
        pronto=false;menu=false;erro=false;etapa="Traçando a rota";
        FecharInterface();foco=null;tempoDuelo=0;abalo=Vector3.zero;faiscas.Limpar();
        Shader.SetGlobalVector(perigoId,Vector4.zero);
        manto?.Dispose();manto=null;
        foreach(var a in atores)Destroy(a.raiz.gameObject);
        atores.Clear();descobertos.Clear();perto=eu=null;
        mundo?.Dispose();mundo=null;
        foreach(var modelo in modelos.Values)modelo.Dispose();modelos.Clear();
        vel=Vector3.zero;vertical=salto=0;energia=100;acao=null;aviso="";
        perto=null;inicio=esquiva=pousou=-10;balanco=0;sequencia=0;exausto=false;
        defesa=false;querCorrer=false;direcao=Vector3.zero;passada=passoVertical=oscilacao=0;
        porto=Array.FindIndex(portos,p=>p.id==alvo);
        yield return Pacote.Buscar("Ilhas/"+alvo,b=>mundo=new Cenario(b,cel),Falha);
        if(erro)yield break;
        var dados=mundo.dados;
        string fera=alvo.Contains("drum")||alvo.Contains("minion")?"lobo":alvo.Contains("alabasta")?"escorpiao":
            alvo.Contains("little-garden")||alvo.Contains("rusukaina")?"saurio":alvo.Contains("amazon")?"serpente":"javali";
        string[] roupas={"guia","correio","medica","Ferreiro"};
        string boss=fera=="saurio"?"obsidiana":"saurio";
        foreach(var item in new[]{visual,fera,boss,"guia","correio","medica","Ferreiro","gaivota"}){
            if(modelos.ContainsKey(item))continue;
            etapa=dados.nome+"  ·  "+(modelos.Count+1)+"/8";
            yield return Pacote.Buscar("Elenco/"+item,b=>modelos.Add(item,new Molde(b)),Falha);
            if(erro)yield break;
        }
        eu=Criar(visual,0,28,"Capitão");
        eu.raiz.rotation=Quaternion.Euler(0,180,0);
        eu.armado=visual=="espadachim";
        pedidoAte=-1;
        CriarRastro();
        if(visual=="kael"||visual=="espadachim"||visual=="rio"||visual=="atlas"||visual=="raca-humano"){
            manto=new Manto(eu,tecido){ativo=exibirManto};
        }
        var guia=Criar("guia",-1.4f,20,"Nara");
        guia.texto="Procure "+dados.pontos[0].nome+". Siga os marcos da ilha e procure o guardião ao norte.";
        int j=0;
        foreach(var ponto in dados.habitantes){
            var a=Criar(roupas[1+j++%3],ponto.x,ponto.z,ponto.nome);a.texto=ponto.texto;
        }
        foreach(var ponto in dados.inimigos){
            var a=Criar(fera,ponto.x,ponto.z,fera);a.hostil=true;
        }
        var rei=Criar(boss,0,-47,dados.chefe);
        rei.chefe=rei.hostil=true;rei.vida=260;rei.raiz.localScale*=1.62f;
        for(j=0;j<4;j++){var a=Criar("gaivota",0,0,"Gaivota");a.viajando=j+1;}
        oceano.position=Vector3.up*(alvo=="novo-zou"?-35:0);
        yaw=alvoYaw=180;pitch=alvoPitch=5.84f;distCam=zoom=alvoZoom=4.92f;suave=pos;
        comparar=teste&&Application.absoluteURL.Contains("comparar=1");
        if(comparar){pitch=alvoPitch=11;distCam=zoom=alvoZoom=5.6f;}
        if(teste&&Application.absoluteURL.Contains("frente=1"))yaw=alvoYaw=0;
        if(retrato)Retrato(true,true);
        else proximidade=0;
        DefinirLuz();pronto=true;etapa="";
        MostrarInterface();
        Debug.Log("MARE_JOGAVEL "+dados.id+" "+visual+" URP "+GraphicsSettings.currentRenderPipeline.name);
    }
    Ator Criar(string id,float x,float z,string nome){
        var a=new Ator(modelos[id],personagens,mundo.Pos(x,z),nome);atores.Add(a);return a;
    }
    void DefinirLuz(){
        float h=horaLuz*Mathf.PI/12-Mathf.PI*.5f,dia=Mathf.SmoothStep(0,1,Mathf.Clamp01((Mathf.Sin(h)+.25f)*2));
        float por=Mathf.Clamp01(1-Mathf.Abs(Mathf.Sin(h))/.48f);
        sol.transform.rotation=Quaternion.Euler(14+Mathf.Abs(Mathf.Sin(h))*54,155-52*Mathf.Cos(h),0);
        sol.intensity=.53f+dia*.86f;
        sol.color=Color.Lerp(Color.Lerp(new Color(.48f,.69f,1),new Color(1,.944f,.82f),dia),new Color(1,.624f,.315f),por);
        sol.shadows=LightShadows.Soft;sol.shadowStrength=.96f;
        var linha=Color.Lerp(Color.Lerp(new Color(.052f,.096f,.231f),new Color(.461f,.771f,.989f),dia),new Color(1,.421f,.182f),por);
        var alto=Color.Lerp(new Color(.007f,.014f,.073f),new Color(.013f,.228f,.711f),dia);
        alto=Color.Lerp(alto,new Color(.114f,.054f,.299f),por*.81f);
        alto.a=dia;RenderSettings.fogColor=linha;
        RenderSettings.ambientSkyColor=Color.Lerp(new Color(.177f,.21f,.47f),new Color(.81f,.913f,1),dia);
        RenderSettings.ambientEquatorColor=Color.Lerp(new Color(.149f,.207f,.323f),new Color(.598f,.677f,.829f),dia);
        RenderSettings.ambientGroundColor=Color.Lerp(new Color(.141f,.12f,.219f),new Color(.492f,.396f,.424f),dia);
        Shader.SetGlobalVector("_MareLinha",linha);Shader.SetGlobalVector("_MareCima",alto);
        Shader.SetGlobalFloat("_Poente",por);
    }
    void Avisar(string s){aviso=s;fimMensagem=Time.time+3.6f;}
    void Update(){
        if(campanha)return;
        if(!pronto)return;
        if(Input.GetKeyDown(KeyCode.Escape)||Input.GetKeyDown(KeyCode.M)){
            menu=!menu;
            if(teste)Debug.Log("MARE_MAPA "+menu);
        }
        if(menu)return;
        Controles();
        if(retrato&&(direcao.sqrMagnitude>.001f||acao!=null||foco!=null||salto>0||Time.time-esquiva<.44f||Time.time-eu.ultimoDano<.35f)){
            Retrato(false);
            direcao=Quaternion.Euler(0,alvoYaw-yaw,0)*direcao;
            yaw=alvoYaw;
        }
        float delta=dt;
        if(horaLuz!=hora){
            horaLuz=Mathf.MoveTowards(horaLuz,hora,delta*5.7f);
            DefinirLuz();
        }
        if(eu.vida<=0){eu.Pos=eu.origem;suave=eu.Pos;eu.vida=100;vel=Vector3.zero;Avisar("De volta ao porto");}
        bool rolar=Time.time-esquiva<.44f;
        if(energia<1)exausto=true;
        else if(energia>=20)exausto=false;
        float marcha=defesa?1.8f:querCorrer&&!exausto?8.7f:4.36f;
        energia=Mathf.Clamp(energia+delta*(marcha>6&&direcao.sqrMagnitude>.1f?-12:14),0,100);
        var desejo=rolar?desvio*10.6f:direcao*marcha;
        if(foco!=null&&!rolar){
            var ate=foco.Pos-pos;ate.y=0;
            if(ate.magnitude<(foco.chefe?2.12f:1.53f))desejo-=ate.normalized*Mathf.Max(0,Vector3.Dot(desejo,ate.normalized));
        }
        var anterior=vel;
        float resposta=rolar?33:direcao.sqrMagnitude<.01f?18:Vector3.Dot(vel,desejo)<0?21:13;
        vel=Vector3.Lerp(vel,desejo,1-Mathf.Exp(-delta*resposta));
        if(foco!=null&&(foco.vida<=0||(foco.Pos-pos).sqrMagnitude>625))foco=null;
        if(foco!=null&&!rolar)eu.Olhar(foco.Pos-pos,delta);
        else if(acao!=null&&Time.time-inicio<=.27f)eu.Olhar(orientacaoGolpe,delta);
        else eu.Olhar(desejo.sqrMagnitude>.01f?desejo:vel,delta);
        var passo=(vel+anterior)*(.5f*delta);
        int n=Mathf.Max(1,Mathf.CeilToInt(passo.magnitude/.092f));
        for(int j=0;j<n;j++)Andar(eu,passo/n);
        float antes=salto;
        salto=Mathf.Max(0,salto+vertical*delta-8*delta*delta);vertical-=16*delta;
        if(antes>0&&salto<=0)pousou=Time.time;
        if(salto<=0)vertical=0;
        eu.Pos=mundo.Pos(pos.x,pos.z)+Vector3.up*salto;
        Shader.SetGlobalVector("_MareVento",new Vector4(pos.x,pos.y,pos.z,1));
        string clipe=vel.magnitude>6?"corrida":vel.magnitude>.22f?"passo":"repouso";
        float fase=-1;
        if(acao!=null){
            var dados=eu.dados.clips[acao];
            float tempo=Time.time-inicio;
            if(!acertou&&tempo>=dados.contato){Acertar();acertou=true;}
            if(tempo>=dados.duracao)acao=null;else{clipe=acao;fase=tempo/dados.duracao;}
        }else if(rolar){clipe="esquiva";fase=(Time.time-esquiva)/.44f;}
        else if(salto>0){clipe="salto";fase=Mathf.Clamp01(.5f-vertical/12);}
        else if(defesa)clipe="guarda";
        float passoAnim=clipe=="corrida"?vel.magnitude/8.7f:clipe=="passo"?vel.magnitude/4.36f:1;
        eu.Animar(clipe,delta,0,passoAnim,fase,Time.time-pousou);
        eu.Apoiar(mundo,delta,salto==0&&acao==null&&!rolar,vel,anterior);
        manto?.Mover(delta,vel,vertical);
        rastro.emitting=acao!=null&&fase>.082f&&fase<.657f;
        if(acao==null&&pedidoAte>=Time.time)Golpear(proximoForte);
        Vizinhos(delta);
        foreach(var a in mundo.dados.pontos){
            var b=mundo.Pos(a.x,a.z);
            if((b-pos).sqrMagnitude<7&&!descobertos.Contains(b)){
                descobertos.Add(b);Avisar(a.nome+"  ·  "+descobertos.Count+"/3");
            }
        }
    }
    void Andar(Ator a,Vector3 d){
        Vector3 p=a.Pos;
        var x=p+Vector3.right*d.x;if(mundo.Livre(x))p=x;
        var z=p+Vector3.forward*d.z;if(mundo.Livre(z))p=z;
        a.Pos=mundo.Pos(p.x,p.z);
    }
    void LateUpdate(){
        if(campanha){if(pronto)ExibirCampanha();return;}
        if(!pronto)return;
        float delta=dt;
        var adversario=foco;
        if(adversario==null&&perto!=null&&perto.hostil&&perto.vida>0&&Time.time<tempoDuelo)adversario=perto;
        float espaco=0;
        if(adversario!=null){
            Vector3 diferenca=adversario.Pos-pos;
            espaco=1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(2,8,diferenca.magnitude));
            float aprox=Mathf.Atan2(diferenca.x,diferenca.z)*Mathf.Rad2Deg;
            if(diferenca.sqrMagnitude>.3f)alvoYaw=aprox-ladoCamera*espaco*53;
            alvoPitch=10+espaco*5.5f-Mathf.Clamp(diferenca.y*3,-9,10);
        }
        proximidade=Mathf.Lerp(proximidade,retrato?1:0,1-Mathf.Exp(-delta*10));
        yaw=Mathf.LerpAngle(yaw,alvoYaw,1-Mathf.Exp(-delta*(adversario==null&&proximidade<.01f?24:9)));
        pitch=Mathf.Lerp(pitch,alvoPitch,1-Mathf.Exp(-delta*21));
        zoom=Mathf.Lerp(zoom,alvoZoom+(adversario==null?0:1.12f-espaco*1.12f),1-Mathf.Exp(-delta*9));
        suave=Vector3.Lerp(suave,pos,1-Mathf.Exp(-delta*13));
        float h=Mathf.Clamp(eu.raiz.localScale.y/.474f, .54f,2.34f);
        passada+=delta*vel.magnitude*3.88f;
        oscilacao=Mathf.Lerp(oscilacao,salto>0?0:Mathf.Min(1,vel.magnitude*.16f),1-Mathf.Exp(-delta*16));
        passoVertical=Mathf.Lerp(passoVertical,.017f*oscilacao*Mathf.Sin(passada),1-Mathf.Exp(-delta*12));
        Vector3 centro=Vector3.Lerp(pos,suave,.56f)+Vector3.up*(((comparar?1.21f:1.415f)+passoVertical)*h);
        if(adversario==null)centro+=Vector3.up*.227f*h*Mathf.Clamp01((3.51f-zoom)*.85f);
        if(proximidade>.001f&&eu.cabeca){
            centro=Vector3.Lerp(centro,eu.cabeca.position+Vector3.up*.034f*h,proximidade);
        }
        if(adversario!=null)centro+=Vector3.ClampMagnitude(adversario.Pos-pos,4)*(.26f+.22f*espaco)-Vector3.up*.25f*espaco;
        abalo*=Mathf.Exp(-delta*18);
        centro+=abalo*Mathf.Sin(Time.time*79);
        var recuo=Quaternion.Euler(pitch,yaw,0)*Vector3.back;
        float desejada=zoom*h;
        for(float d=.58f;d<desejada;d+=.098f){
            var q=centro+recuo*d;
            if(!mundo.Livre(q,.23f)&&mundo.Altura(q.x,q.z)>.23f||mundo.Altura(q.x,q.z)>q.y-.2f){
                desejada=Mathf.Max(.63f,d-.11f);break;
            }
        }
        distCam=Mathf.Min(desejada,Mathf.Lerp(distCam,desejada,1-Mathf.Exp(-delta*11)));
        balanco=Mathf.MoveTowards(balanco,0,delta*1.1f);
        transform.position=centro+recuo*(distCam+balanco);transform.LookAt(centro);
        horizonte.position=transform.position;
        float fov=Mathf.Lerp((cam.aspect<.83f?63:52)+.34f*vel.magnitude,cam.aspect<.83f?38:29,proximidade);
        cam.fieldOfView=Mathf.Lerp(cam.fieldOfView,fov,1-Mathf.Exp(-delta*9));
        if(nivel>0&&proximidade>.64f&&SystemInfo.supportedRenderTargetCount>1){
            profundidade.gaussianStart.value=distCam+.38f*h;
            profundidade.gaussianStart.overrideState=true;
            profundidade.gaussianEnd.Override(distCam+2.36f*h);
            profundidade.mode.value=DepthOfFieldMode.Gaussian;
        }else profundidade.mode.value=DepthOfFieldMode.Off;
        SombraLocal();
        mundo.Mostrar(cam);
        faiscas.Renderizar(cam);
        AtualizarInterface();
    }
    void OnDestroy(){
        LiberarCampanha();
        if(ambiente&&ambiente.HasInstantiatedProfile()){
            foreach(var c in ambiente.profile.components)Destroy(c);
            Destroy(ambiente.profile);
        }
        manto?.Dispose();faiscas?.Dispose();Destroy(tecido);Destroy(folhas);FecharInterface();
        if(menuAberto)Time.timeScale=1;
        mundo?.Dispose();
        foreach(var m in modelos.Values)m.Dispose();
        foreach(var go in new[]{horizonte,oceano})if(go){
            Destroy(go.GetComponent<MeshFilter>().sharedMesh);Destroy(go.gameObject);
        }
        Destroy(personagens);Destroy(agua);Destroy(ceu);Destroy(vento);
    }
}
}
