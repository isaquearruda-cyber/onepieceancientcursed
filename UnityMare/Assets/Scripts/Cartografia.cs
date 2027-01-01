using System;
using UnityEngine;
namespace Mare {
public static class Cartografia {
    // R acompanha o contato com o piso, G a cota da água, B e A a força e a altura da lanterna local.
    public static Texture2D Pintar(Local local,Func<float,float,float> altura) {
        const int n=512;
        var pixels=new Color32[n*n];
        for(int j=0;j<n;j++)for(int i=0;i<n;i++){
            float x=i*.5f-150,z=j*.5f-132;
            float h=x< -129||x>83||z< -115||z>89?-5:altura(x,z);
            pixels[i+n*j]=new Color32(255,(byte)Mathf.Clamp((h+5)*25,0,255),0,255);
        }
        void Circulo(Ponto p,bool luz){
            float w=p.w>0?p.w:p.r,d=p.w>0?p.d:p.r;
            float alcance=luz?4:Mathf.Max(w,d)+Mathf.Max(2,p.copa*.58f);
            int cx=Mathf.RoundToInt((p.x+150)*2),cz=Mathf.RoundToInt((p.z+132)*2),r=Mathf.CeilToInt(alcance*2);
            for(int j=Mathf.Max(0,cz-r);j<=Mathf.Min(n-1,cz+r);j++)
            for(int i=Mathf.Max(0,cx-r);i<=Mathf.Min(n-1,cx+r);i++){
                int k=i+j*n;float x=Mathf.Abs(i*.5f-150-p.x),z=Mathf.Abs(j*.5f-132-p.z);
                float d2=x*x+z*z;
                if(luz){
                    float valor=255*Mathf.Exp(-.27f*d2);
                    if(valor>pixels[k].b){
                        pixels[k].b=(byte)valor;
                        pixels[k].a=(byte)Mathf.Clamp(p.y*8,0,255);
                    }
                    continue;
                }
                float u=Mathf.Max(0,x-w),v=Mathf.Max(0,z-d);
                float a=p.w>0?u*u+v*v:d2/Mathf.Max(.54f,w*w*2);
                float sombra=.72f*Mathf.Exp(-.86f*a);
                if(p.copa>0)sombra=Mathf.Max(sombra,.4f*Mathf.Clamp01(1-3.8f*d2/(p.copa*p.copa)));
                pixels[k].r=(byte)Mathf.Min(pixels[k].r,255*(1-sombra));
            }
        }
        foreach(var a in local.obst)Circulo(a,false);
        if(local.luzes!=null)foreach(var a in local.luzes)Circulo(a,true);
        var tex=new Texture2D(n,n,TextureFormat.RGBA32,true,true){wrapMode=TextureWrapMode.Clamp,filterMode=FilterMode.Bilinear,name="Costa e iluminação"};
        tex.SetPixels32(pixels);tex.Apply(true,true);return tex;
    }
    public static Mesh Particulas(Ponto[] luzes,bool neve,int efeito=2){
        int n=luzes==null?(neve?720:188):luzes.Length;
        var p=new Vector3[n*4];var uv=new Vector2[n*4];var dados=new Vector2[n*4];var tri=new int[n*6];
        var rand=new System.Random(524);
        float Prox()=>(float)rand.NextDouble();
        for(int i=0;i<n;i++){
            int k=i*4;
            Vector3 centro=luzes==null?new Vector3(Prox()*28,Prox()*14,Prox()*28):new Vector3(luzes[i].x,luzes[i].y,luzes[i].z);
            Vector2 tipo=new Vector2(luzes!=null?efeito:neve?1:0,efeito==5?(i%10)*.1f:Prox());
            for(int a=0;a<4;a++){
                p[k+a]=centro;uv[k+a]=new Vector2((a&1)*2-1,(a&2)-1);dados[k+a]=tipo;
            }
            int t=i*6;tri[t]=k;tri[t+1]=k+1;tri[t+2]=k+2;tri[t+3]=k+2;tri[t+4]=k+1;tri[t+5]=k+3;
        }
        return new Mesh{name=luzes==null?"Brisa":efeito==3?"Vagalumes":efeito==4?"Folhas":efeito==5?"Chaminés":"Lanternas",vertices=p,uv=uv,uv2=dados,triangles=tri,bounds=new Bounds(Vector3.zero,Vector3.one*512)};
    }
}
}
