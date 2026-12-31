// Executar na raiz depois de alterar elenco.js ou a geometria das feras.
// Integra a visibilidade da hemisfera de cada vértice em pose de repouso.
// O navegador só lê um byte por vértice e aplica a luz dinâmica por cima.
const fs=require('node:fs');
global.window=global;
global.THREE=require('../assets/vendor/three.min.js');
require('../assets/characters/mare/elenco.js');
require('../fauna.js');
const {sqrt,sin,cos,min,max,ceil,floor,PI}=Math;
function visibilidade(p,n,faces){
 const lado=896,amostras=96,total=p.length/3;
 const x=new Float32Array(total),y=new Float32Array(total),z=new Float32Array(total);
 const peso=new Float32Array(total),sombra=new Float32Array(total);
 const mapa=new Float32Array(lado*lado);
 const caixa=new THREE.Box3().setFromArray(p).getBoundingSphere(new THREE.Sphere());
 const {x:cx,y:cy,z:cz}=caixa.center,escala=(lado*.5-2)/caixa.radius;
 for(let t=0;t<amostras;t++){
   // Amostragem de Fibonacci. Os eixos X e Y formam o plano da imagem.
   const angulo=PI*(3-sqrt(5))*t,s=sin(angulo),c=cos(angulo),h=(2*t+1)/amostras-1;
   const r=sqrt(1-h*h),dx=c*r,dy=h,dz=s*r;
   for(let i=0;i<total;i++){
     const a=p[i*3]-cx,b=p[i*3+1]-cy,d=p[i*3+2]-cz;
     x[i]=lado/2+(s*a-c*d)*escala;
     y[i]=lado/2+(r*b-h*(c*a+s*d))*escala;
     z[i]=(dx*a+dy*b+dz*d)*escala
   }
   mapa.fill(-Infinity);
   for(let i=0;i<faces.length;i+=3){
     const a=faces[i],b=faces[i+1],d=faces[i+2];
     const x0=x[a],y0=y[a],bx=x[b]-x0,by=y[b]-y0,ex=x[d]-x0,ey=y[d]-y0;
     const det=bx*ey-by*ex;
     if(Math.abs(det)<1e-7)continue;
     const ini=ceil(min(x0,x[b],x[d])),fim=floor(max(x0,x[b],x[d]));
     const topo=ceil(min(y0,y[b],y[d])),base=floor(max(y0,y[b],y[d]));
     for(let j=topo;j<=base;j++)for(let l=ini;l<=fim;l++){
        const u=((l-x0)*ey-(j-y0)*ex)/det;
        if(u<0||u>1)continue;
        const v=((j-y0)*bx-(l-x0)*by)/det;
        if(v<0||u+v>1)continue;
        const k=j*lado+l;
        mapa[k]=max(mapa[k],z[a]+(z[b]-z[a])*u+(z[d]-z[a])*v)
     }
   }
   for(let i=0;i<total;i++){
      const w=n[i*3]*dx+n[i*3+1]*dy+n[i*3+2]*dz;
      if(w<.075)continue;
      const j=floor(x[i]+.5)+lado*floor(y[i]+.5),d=mapa[j]-z[i];
      const incidencia=w*(1+.37*h);
      peso[i]+=incidencia;
      if(d>.86/w+.28)sombra[i]+=incidencia/(1+d*d/39000)
   }
 }
 // Filtrar ao longo de arestas conectadas, nunca entre superfícies vizinhas.
 const soma=new Float32Array(total),contagem=new Uint16Array(total);
 for(let i=0;i<total;i++)sombra[i]/=peso[i]||1;
 for(let j=0;j<faces.length;j+=3){
    const a=faces[j],b=faces[j+1],d=faces[j+2];
    soma[a]+=sombra[b]+sombra[d];soma[b]+=sombra[a]+sombra[d];soma[d]+=sombra[a]+sombra[b];
    contagem[a]+=2;contagem[b]+=2;contagem[d]+=2
 }
 const out=Buffer.alloc(total);
 for(let i=0;i<total;i++)out[i]=Math.round(255*min(1,.62*sombra[i]+.38*soma[i]/(contagem[i]||1)));
 return out.toString('base64')
}
const todos={};
for(const [id,modelo] of Object.entries(MareDados)){
 const raw=Buffer.from(modelo.bin,'base64');
 let offset=0;
 const p=[],norm=[],indices=[];
 for(const parte of modelo.partes){
    const base=p.length/3;
    for(let i=0;i<parte.n;i++,offset+=18){
       for(let d=0;d<3;d++){
          p.push(raw.readInt16LE(offset+d*2)/1e4);
          norm.push(raw.readInt8(offset+6+d)/127)
       }
    }
    for(let i=0;i<parte.q;i++,offset+=2)if(parte.parte!==4)indices.push(base+raw.readUInt16LE(offset))
 }
 todos[id]=visibilidade(p,norm,indices);console.log(id,p.length/3)
}
for(const tipo of ['lobo','javali','montaria','saurio','serpente','escorpiao','obsidiana','gaivota','peixe0','peixe1','peixe2']){
 const {geometry:g}=Fauna.criar(tipo,new THREE.Group()).mesh;
 todos[tipo]=visibilidade(g.attributes.position.array,g.attributes.normal.array,g.index.array);
 console.log(tipo,g.attributes.position.count)
}
fs.writeFileSync('assets/characters/mare/oclusao.js','// Gerado com node tools/iluminar-mare.cjs\nwindow.OclusaoMare='+JSON.stringify(todos)+';\n');
