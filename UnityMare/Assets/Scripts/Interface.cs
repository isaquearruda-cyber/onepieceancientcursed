using System;
using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.Scripting;
namespace Mare {
public partial class Ilha {
    bool interfaceWeb;
#if UNITY_WEBGL && !UNITY_EDITOR
    float proximaUI;
#endif
    int Capa=>manto==null?-1:manto.ativo?1:0;
#if UNITY_WEBGL && !UNITY_EDITOR
    [DllImport("__Internal")] static extern int MareChegar(string local,string portos,string linhas,string id,float hora,int grafico,int capa);
    [DllImport("__Internal")] static extern void MareSair();
    [DllImport("__Internal")] static extern void MareDano(float x,float y,int dano,int tipo);
    [DllImport("__Internal")] static extern void MareQuadro(float x,float z,float yaw,float hp,float energia,int pontos,int menu,int toque,float hora,int grafico,string alvo,float px,float py,float vida,int perigo,int tipo,string aviso,int capa,float rumo,int retrato);
#endif
    void MostrarDano(Vector3 local,int dano,int tipo){
#if UNITY_WEBGL && !UNITY_EDITOR
        if(!interfaceWeb)return;
        var tela=cam.WorldToViewportPoint(local);
        if(tela.z>0)MareDano(tela.x,1-tela.y,dano,tipo);
#endif
    }
    void MostrarInterface(){
#if UNITY_WEBGL && !UNITY_EDITOR
        interfaceWeb=MareChegar(JsonUtility.ToJson(mundo.dados),Resources.Load<TextAsset>("Mare/Portos").text,Resources.Load<TextAsset>("Mare/Linhagens").text,visual,hora,nivel,Capa)!=0;
#endif
    }
    void FecharInterface(){
#if UNITY_WEBGL && !UNITY_EDITOR
        if(interfaceWeb)MareSair();
#endif
        interfaceWeb=false;
    }
    void AtualizarInterface(){
#if UNITY_WEBGL && !UNITY_EDITOR
        if(!interfaceWeb||Time.unscaledTime<proximaUI)return;
        proximaUI=Time.unscaledTime+.044f;
        Ator a=foco??perto;
        Vector3 tela=a==null?Vector3.zero:cam.WorldToViewportPoint(a.Pos+Vector3.up*(a.chefe?3.47f:a.hostil?1.71f:2.24f));
        int descobertas=0;
        for(int j=0;j<mundo.dados.pontos.Length;j++){
            var p=mundo.dados.pontos[j];
            if(descobertos.Contains(mundo.Pos(p.x,p.z)))descobertas|=1<<j;
        }
        MareQuadro(pos.x,pos.z,yaw,eu.vida,energia,descobertas,menu?1:0,toqueAtivo?1:0,hora,nivel,
            a==null||tela.z<=0?"":a.nome,tela.x,1-tela.y,a==null?0:a.vida/(a.chefe?260:100),
            a!=null&&a.impacto>0?1:0,a==null?0:a.hostil?2:1,Time.time<fimMensagem?aviso??"":"",Capa,eu.raiz.eulerAngles.y,retrato?1:0);
#endif
    }
    [Preserve] public void Ordem(string comando){
        if(!pronto||!interfaceWeb||string.IsNullOrEmpty(comando))return;
        if(comando=="menu"){menu=!menu;return;}
        if(comando=="manto"){TrocarManto();return;}
        if(!menu){
            switch(comando){
                case "retrato":Retrato(!retrato);break;
                case "golpe":Golpear(false);break;
                case "forte":Golpear(true);break;
                case "salto":Pular();break;
                case "esquiva":Rolar();break;
                case "foco":Fixar();break;
                case "falar":Falar();break;
                case "guarda":guardaTela=true;break;
                case "soltar":guardaTela=false;break;
            }
            return;
        }
        if(comando=="soltar"){guardaTela=false;return;}
        string[] p=comando.Split('=');
        if(p.Length!=2||!int.TryParse(p[1],out int i)||i<0)return;
        string nome="";
        if(p[0]=="porto"&&i<portos.Length){
            alvo=portos[i].id;nome=portos[i].nome;
        }else if(p[0]=="visual"&&i<modelosUI.Length+linhagens.Length){
            nome=i<4?modelosUI[i]:linhagens[i-4].nome;
            visual=i<4?nome.ToLowerInvariant():"raca-"+linhagens[i-4].id;
        }else if(p[0]=="hora"&&i<horarios.Length){
            nome=periodos[i];hora=horarios[i];DefinirLuz();menu=false;
        }else if(p[0]=="nivel"&&i<=1){nome=i==0?"Leve":"Alta qualidade";Qualidade(i);}
        else return;
        if(teste)Debug.Log("MARE_PAINEL "+nome);
        if(p[0]=="porto"||p[0]=="visual")StartCoroutine(Carregar());
    }
}
}
