using UnityEngine;
using UnityEngine.Rendering;
namespace Mare {
sealed class Impacto {
    const int n=17;
    readonly Mesh mesh;
    readonly Vector3[] pos=new Vector3[n*4];
    readonly Color[] tons=new Color[n*4];
    readonly Material tinta;
    Vector3 centro,rumo;
    float nascimento=-1,escala;
    bool guarda;
    public Impacto(Material mat){
        tinta=mat;mesh=new Mesh{name="Faíscas de contato"};mesh.MarkDynamic();
        var uv=new Vector2[n*4];var tri=new int[n*6];
        for(int i=0;i<n;i++){
            int v=4*i,k=6*i;
            uv[v]=new Vector2(0,.5f);uv[v+1]=new Vector2(.5f,0);
            uv[v+2]=new Vector2(.5f,1);uv[v+3]=new Vector2(1,.5f);
            tri[k]=v;tri[k+1]=v+1;tri[k+2]=v+2;
            tri[k+3]=v+1;tri[k+4]=v+2;tri[k+5]=v+3;
        }
        mesh.vertices=pos;mesh.uv=uv;mesh.triangles=tri;
    }
    public void Limpar(){nascimento=-1;}
    public void Emitir(Vector3 p,Vector3 direcao,float forca,bool bloqueio){
        centro=p;rumo=direcao;escala=forca;guarda=bloqueio;nascimento=Time.time;
    }
    public void Renderizar(Camera camera){
        float t=(Time.time-nascimento)/.32f;
        if(t<0||t>=1)return;
        var cor=guarda?new Color(.12f,.72f,1,1-t):new Color(1,.42f,.064f,1-t);
        var cima=camera.transform.up;var lado=camera.transform.right;
        for(int j=0;j<n;j++){
            float a=2.39996f*j+nascimento;
            var d=(lado*Mathf.Cos(a)+cima*Mathf.Sin(a)+rumo*(.33f+.2f*Mathf.Sin(j*5))).normalized;
            var largura=Vector3.Cross(d,camera.transform.forward)*(.059f*(1-t)*escala);
            float dist=(.68f+.37f*Mathf.Sin(j*47))*(1-(1-t)*(1-t))*escala;
            var centroAtual=centro+d*dist-Vector3.up*(.52f*t*t);
            int k=j*4;
            pos[k]=centroAtual-d*(1-t)*.14f*escala;
            pos[k+1]=centroAtual+largura;pos[k+2]=centroAtual-largura;
            pos[k+3]=centroAtual+d*(1-t)*.37f*escala;
            tons[k]=tons[k+1]=tons[k+2]=tons[k+3]=cor;
        }
        mesh.vertices=pos;mesh.colors=tons;mesh.bounds=new Bounds(centro,Vector3.one*6);
        var op=new RenderParams(tinta){worldBounds=mesh.bounds,shadowCastingMode=ShadowCastingMode.Off,receiveShadows=false,lightProbeUsage=LightProbeUsage.Off};
        Graphics.RenderMesh(op,mesh,0,Matrix4x4.identity);
    }
    public void Dispose(){Object.Destroy(mesh);}
}
}
