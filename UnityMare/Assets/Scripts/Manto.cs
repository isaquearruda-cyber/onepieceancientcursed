using UnityEngine;
using UnityEngine.Rendering;
namespace Mare {
// Tecido preso aos dois ombros, com tempo de resposta maior perto da barra.
sealed class Manto {
    const int larg=23,alt=15;
    readonly Vector3[] vertices=new Vector3[larg*alt];
    readonly Vector3[] historico=new Vector3[alt];
    readonly Transform esq,dir,corpo;
    readonly Mesh mesh;
    readonly MeshRenderer render;
    public bool ativo=true;
    bool iniciou;
    float fase;
    public Manto(Ator a,Material mat){
        esq=a.Junta("UpperArmL");dir=a.Junta("UpperArmR");corpo=a.raiz;
        var go=new GameObject("Manto da rosa dos ventos");
        go.transform.SetParent(corpo,false);
        mesh=new Mesh{name="Sarja do capitão"};mesh.MarkDynamic();
        var uv=new Vector2[vertices.Length];var cor=new Color[vertices.Length];
        int[] tri=new int[(larg-1)*(alt-1)*6];
        int k=0;
        for(int y=0;y<alt;y++)for(int x=0;x<larg;x++){
            int j=y*larg+x;
            uv[j]=new Vector2(x/(larg-1f),y/(alt-1f));cor[j]=Color.white;
            if(x==larg-1||y==alt-1)continue;
            tri[k++]=j;tri[k++]=j+1;tri[k++]=j+larg;
            tri[k++]=j+1;tri[k++]=j+larg+1;tri[k++]=j+larg;
        }
        mesh.vertices=vertices;mesh.uv=uv;mesh.colors=cor;mesh.triangles=tri;
        go.AddComponent<MeshFilter>().sharedMesh=mesh;
        render=go.AddComponent<MeshRenderer>();render.sharedMaterial=mat;
        render.shadowCastingMode=ShadowCastingMode.TwoSided;
    }
    public void Mover(float dt,Vector3 vel,float queda){
        render.enabled=ativo;
        if(!ativo){iniciou=false;return;}
        if(dt<=0||!esq||!dir)return;
        float escala=corpo.localScale.y/.474f;
        var eixo=dir.position-esq.position;
        float largura=Mathf.Max(.2f*escala,eixo.magnitude*.59f);
        var centro=.5f*(esq.position+dir.position)+Vector3.up*.056f*escala;
        var costas=Vector3.Cross(Vector3.up,eixo).normalized;
        var lado=eixo.normalized;
        float correr=Mathf.Clamp01(vel.magnitude*.116f);
        float t=Time.time;
        fase=Mathf.Repeat(fase+dt*(3+3*correr),2*Mathf.PI);
        for(int y=0;y<alt;y++){
            float u=y/(alt-1f),curva=u*u;
            var alvo=centro+costas*escala*(.124f+.293f*u+.44f*curva*correr)-
                Vector3.up*escala*(u*(.867f-.18f*correr)+Mathf.Clamp(queda*.029f,-.17f,.11f)*curva);
            var ponto=iniciou?Vector3.Lerp(historico[y],alvo,1-Mathf.Exp(-dt*(16f+83*(1-u)))):alvo;
            // Limitar o desvio evita atravessar o torso em giros de 180 graus.
            ponto=alvo+Vector3.ClampMagnitude(ponto-alvo,.124f*curva*escala);
            historico[y]=ponto;
            for(int x=0;x<larg;x++){
                float v=x*2/(larg-1f)-1;
                float dobra=Mathf.Cos(15.7f*v+u*.91f)*(.012f+.026f*u);
                float onda=Mathf.Sin(5*v-6*u+fase);
                var p=ponto+lado*(largura*(v*(1+.26f*u)+curva*.13f*Mathf.Sin(t*2-4*u)));
                p+=costas*(dobra+.061f*(1-v*v)+onda*curva*.054f)*escala;
                p+=Vector3.up*(curva*(.031f*onda+.208f*v*v+.082f*v)-.031f*v*v)*escala;
                vertices[x+larg*y]=corpo.InverseTransformPoint(p);
            }
        }
        iniciou=true;mesh.vertices=vertices;mesh.RecalculateNormals();mesh.RecalculateBounds();
    }
    public void Dispose(){Object.Destroy(mesh);}
}
}
