using UnityEngine;
namespace Mare{
public partial class Ilha {
    GUIStyle nomeUI,nota,botao,legenda;
    Vector2 scroll;
    int aba;
    readonly string[] modelosUI={"Kael","Rio","Atlas","Espadachim"};
    readonly string[] periodos={"Manhã","Tarde","Pôr do sol","Noite"};
    readonly float[] horarios={8f,15.5f,17.87f,22f};
    readonly Color oceanoUI=new Color(.022f,.085f,.143f,.99f),verde=new Color(.221f,.918f,.819f);
    readonly Color marinho=new Color(.023f,.063f,.12f,.966f),ouro=new Color(1,.794f,.394f);
    void Caixa(Rect area,Color cor){GUI.color=cor;GUI.DrawTexture(area,Texture2D.whiteTexture);GUI.color=Color.white;}
    bool Botao(float x,float y,float w,string titulo,bool marcado=false){
        var area=new Rect(x,y,w,39);
        bool aceso=area.Contains(Event.current.mousePosition)||marcado;
        Caixa(area,aceso?ouro:new Color(.039f,.163f,.226f,.951f));
        Caixa(new Rect(x,y+37,w,2),aceso?Color.white:new Color(.224f,.44f,.49f));
        botao.normal.textColor=botao.hover.textColor=botao.active.textColor=aceso?oceanoUI:Color.white;
        bool apertou=GUI.Button(area,titulo,botao);
        if(apertou&&teste)Debug.Log("MARE_PAINEL "+titulo);
        return apertou;
    }
    void OnGUI(){
        if(campanha)return;
        if(interfaceWeb&&pronto)return;
        if(nota==null){
            nomeUI=new GUIStyle(GUI.skin.label){fontSize=22,fontStyle=FontStyle.Bold,alignment=TextAnchor.MiddleLeft};
            nota=new GUIStyle(GUI.skin.label){fontSize=14,alignment=TextAnchor.MiddleCenter,wordWrap=true};
            botao=new GUIStyle(GUIStyle.none){fontSize=14,fontStyle=FontStyle.Bold,alignment=TextAnchor.MiddleCenter,clipping=TextClipping.Clip};
            legenda=new GUIStyle(nota){alignment=TextAnchor.MiddleLeft,fontStyle=FontStyle.Bold,fontSize=13};
            legenda.normal.textColor=Color.white;
            nomeUI.normal.textColor=ouro;nota.normal.textColor=Color.white;
        }
        float escala=Mathf.Clamp(Mathf.Min(Screen.height/640f,Screen.width/876f),.48f,2.1f);
        GUI.matrix=Matrix4x4.Scale(Vector3.one*escala);
        float w=Screen.width/escala,h=Screen.height/escala;
        if(!pronto){
            Caixa(new Rect(0,0,w,h),new Color(.023f,.071f,.126f));
            GUI.Label(new Rect(w*.5f-113,h*.45f-25,330,39),"MARÉ   /   UNITY URP",nomeUI);
            GUI.Label(new Rect(18,h*.45f+17,w-36,63),etapa,nota);
            if(erro&&Botao(w/2-96,h*.58f,192,"Tentar novamente"))StartCoroutine(Carregar());
            return;
        }
        if(menu){
            Caixa(new Rect(0,0,w,h),marinho);
            Caixa(new Rect(0,0,w,4),ouro);
            GUI.Label(new Rect(26,22,380,38),"CARTA DE NAVEGAÇÃO",nomeUI);
            if(Botao(w-135,21,110,"Voltar"))menu=false;
            if(Botao(24,80,124,portos.Length+" portos",aba==0)){aba=0;scroll=Vector2.zero;}
            if(Botao(157,80,123,"Personagem",aba==1)){aba=1;scroll=Vector2.zero;}
            if(Botao(289,80,117,"Horário",aba==2))aba=2;
            if(Botao(415,80,118,"Gráficos",aba==3))aba=3;
            if(aba==3){
                if(Botao(25,149,210,"Alta qualidade",nivel==1))Qualidade(1);
                if(Botao(25,199,210,"Leve",nivel==0))Qualidade(0);
                GUI.Label(new Rect(247,145,w-297,44),"Sombras mais nítidas e resolução completa.",legenda);
                GUI.Label(new Rect(247,195,w-297,44),"Reduz a resolução e os detalhes das sombras.",legenda);
            }else if(aba==2){
                for(int i=0;i<4;i++)if(Botao(25,147+i*48,230,periodos[i],hora==horarios[i])){hora=horarios[i];DefinirLuz();menu=false;}
            }else{
                int n=aba==0?portos.Length:linhagens.Length+4;
                int col=Mathf.Max(1,(int)((w-82)/221));
                float largura=(w-82)/col;
                scroll=GUI.BeginScrollView(new Rect(25,137,w-50,h-192),scroll,new Rect(0,0,w-82,((n+col-1)/col)*49+6));
                int escolha=-1;
                for(int i=0;i<n;i++){
                    string rotulo=aba==0?portos[i].nome:i<4?modelosUI[i]:linhagens[i-4].nome;
                    bool ativo=aba==0?i==porto:visual==(i<4?rotulo.ToLowerInvariant():"raca-"+linhagens[i-4].id);
                    if(Botao(i%col*largura,49*(i/col),largura-8,rotulo,ativo))escolha=i;
                }
                GUI.EndScrollView();
                if(escolha>=0){
                    if(aba==0)alvo=portos[escolha].id;else visual=escolha<4?modelosUI[escolha].ToLowerInvariant():"raca-"+linhagens[escolha-4].id;
                    StartCoroutine(Carregar());
                }
            }
            GUI.Label(new Rect(0,h-46,w,32),"Teste local   ·   A troca de ilha ou personagem reinicia a exploração. Nenhum progresso é gravado na conta.",nota);
            return;
        }
        Caixa(new Rect(20,18,286,72),marinho);
        Caixa(new Rect(20,18,4,72),ouro);
        GUI.Label(new Rect(37,24,265,32),mundo.dados.nome,nomeUI);
        GUI.Label(new Rect(38,53,266,26),portos[porto].mar+"    ·    "+descobertos.Count+"/3 marcos",legenda);
        if(Botao(w-160,19,140,toqueAtivo?"Mapa":"Mapa    [M]"))menu=true;
        if(perto!=null){
            var p=cam.WorldToScreenPoint(perto.Pos+Vector3.up*(perto.chefe?3.25f:2.18f));
            if(p.z>0){
                float px=p.x/escala,py=h-p.y/escala;
                Caixa(new Rect(px-96,py-18,192,33),perto.impacto>0?new Color(.789f,.21f,.085f):marinho);
                GUI.Label(new Rect(px-96,py-18,192,30),perto.impacto>0?"Esquive!   [K]":perto.nome+(perto.hostil?"":"   [E]"),nota);
                if(perto.hostil)Caixa(new Rect(px-96,py+12,192*perto.vida/(perto.chefe?260:100),4),Color.red);
            }
        }
        Caixa(new Rect(20,h-93,283,69),marinho);
        GUI.Label(new Rect(34,h-91,160,32),visual.Replace("raca-","").ToUpperInvariant(),legenda);
        GUI.Label(new Rect(197,h-91,100,32),Mathf.CeilToInt(Mathf.Max(0,eu.vida))+" / 100 HP",nota);
        Caixa(new Rect(34,h-56,253,10),oceanoUI);
        Caixa(new Rect(34,h-56,253*Mathf.Clamp01(eu.vida/100f),10),verde);
        Caixa(new Rect(34,h-39,253*energia/100f,4),ouro);
        if(Time.time<fimMensagem){
            Caixa(new Rect(w*.5f-228,105,456,55),marinho);
            GUI.Label(new Rect(w*.5f-213,105,426,55),aviso,nota);
        }
        if(toqueAtivo){
            if(Botao(w-130,h-66,112,"Atacar"))Golpear(false);
            if(Botao(w-251,h-66,112,"Esquivar"))Rolar();
            if(Botao(w-130,h-115,112,"Pular"))Pular();
            if(Botao(w-251,h-115,112,"Interagir"))Falar();
        }else{
            float largura=Mathf.Min(640,w-354);
            if(largura>365){
                Rect ajuda=new Rect(w-largura-20,h-62,largura,39);
                Caixa(ajuda,marinho);
                GUI.Label(ajuda,largura>565?"WASD Mover   ·   Shift Correr   ·   E Falar   ·   J/R Atacar   ·   K Esquivar   ·   Q Guarda":
                    "WASD Mover   ·   E Falar   ·   J/R Atacar   ·   K Esquivar",nota);
            }
        }
    }
}
}
