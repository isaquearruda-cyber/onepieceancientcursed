// Penteados do Maré. Coordenadas em milésimos do espaço local da cabeça.
// Cada anel da mecha guarda a largura, o arco desde a raiz e o grupo de inércia.
const T=global.THREE;
const {sin,cos,abs,PI,max,min}=Math;
function retirarCorte(g){
   const a=g.attributes,remap=new Int32Array(a.position.count).fill(-1),manter=[];
   for(let i=0;i<remap.length;i++)if(a.acabamento.getW(i)!==3){remap[i]=manter.length;manter.push(i)}
   const idx=[],antes=g.drawRange.count;
   let perto=0;
   for(let j=0;j<g.index.count;j+=3){
      const u=remap[g.index.getX(j)],v=remap[g.index.getX(j+1)],w=remap[g.index.getX(j+2)];
      if(min(u,v,w)<0)continue;
      idx.push(u,v,w);if(j<antes)perto+=3
   }
   for(const [nome,at] of Object.entries(a)){
     const n=at.itemSize,novo=new at.array.constructor(n*manter.length);
     for(const [j,i] of manter.entries())for(let k=0;k<n;k++)novo[j*n+k]=at.array[i*n+k];
     g.setAttribute(nome,new T.BufferAttribute(novo,n,at.normalized))
   }
   g.setIndex(idx);g.setDrawRange(0,perto)
}
function pentear(b,c,id){
 const estilo=id==='espadachim'?3:c.penteado;
 // As raças com a testa livre mantêm o recorte próprio. Os chapéus têm uma copa ajustada.
 if(estilo===4)return;
 const touca=c.chapeu!==0;
 const fibra=new T.Color(c.cabelo),s=b.medidas.cabeca*.004;
 const pos=[],norm=[],tons=[],uv=[],tri=[],longe=[];
 const vetor=p=>new T.Vector3(...p);
 let ordem=0;
 function fechar(inicio,aneis,lados,simplificado=false){
    for(const [destino,pulo] of [[tri,1],[longe,2]]){
       if(simplificado&&pulo===2)continue;
       for(let j=0;j<aneis;j+=pulo)for(let u=0;u<lados;u+=pulo){
          const a=inicio+j*lados+u,b=inicio+j*lados+(u+pulo)%lados;
          const c=a+lados*pulo,d=b+lados*pulo;
          destino.push(a,b,c,b,d,c)
       }
    }
 }
 function mecha(pontos,largura,altura,normal,grupo,torcao=0,pequena=false){
    const n=pequena?8:grupo===0?20:14,lados=pequena?6:grupo===0?14:10,inicio=pos.length/3;
    const curva=new T.CatmullRomCurve3(pontos.map(vetor));
    const plano=vetor(normal).normalize(),semente=(++ordem*.61803399)%1;
    let anterior;
    for(let j=0;j<=n;j++){
       const t=j/n,centro=curva.getPoint(t),eixo=curva.getTangent(t);
       const lado=new T.Vector3().crossVectors(eixo,plano);
       if(lado.lengthSq()<.01&&anterior)lado.copy(anterior);
       lado.normalize();
       if(anterior&&lado.dot(anterior)<0)lado.negate();
       lado.applyAxisAngle(eixo,torcao*t);anterior=lado.clone();
       const fora=new T.Vector3().crossVectors(lado,eixo).normalize();
       const r=max(.009,(.58+.58*sin(PI*(t+.074)))*(1-t**2.45)),w=r*largura,h=r*altura;
       for(let k=0;k<lados;k++){
          const a=k*PI*2/lados,u=sin(a),v=cos(a);
          const g=.95+.05*sin(a*3+t*2);
          const p=centro.clone().addScaledVector(lado,u*w).addScaledVector(fora,v*h*g);
          const normal=fora.clone().multiplyScalar(v).addScaledVector(lado,u*altura/largura).addScaledVector(eixo,(t-.45)*.49).normalize();
          p.multiplyScalar(s).toArray(pos,pos.length);normal.toArray(norm,norm.length);
          const luz=(.75+.39*semente)*(.58+.43*max(0,v)+.17*t);
          fibra.clone().multiplyScalar(luz).toArray(tons,tons.length);
          uv.push(u,t,grupo+semente,31)
       }
    }
    fechar(inicio,n,lados,pequena)
 }
 if(!touca){
   retirarCorte(b.malha.geometry);
   // Base fechada, mais curta junto à testa e prolongada até a nuca.
   for(let j=0;j<=18;j++)for(let k=0;k<40;k++){
      const a=k*PI/20,b=j/18*(1.96-.6*cos(a)-.094*cos(2*a)+.048*sin(9*a));
      const x=sin(a)*sin(b),y=cos(b),z=cos(a)*sin(b);
      pos.push(103*x*s,(116+133*y)*s,(13+134*z)*s);norm.push(x,y,z);
      fibra.clone().multiplyScalar(.69+.13*y).toArray(tons,tons.length);uv.push(x,0,-1,31)
   }
   fechar(0,18,40);
 }
 const atlas=estilo===1,rio=estilo===2,preso=estilo===3;
 // Camadas da nuca em leque. Os comprimentos são desiguais, com pontas que viram para fora.
 if(!touca){
   // Cabelos finos atrás das orelhas. O segundo arco acompanha a curvatura até a nuca.
   for(let i=-7;i<=7;i++){
      const a=i*.197,x=sin(a),z=-cos(a),v=sin(i*7.14+2.2);
      const ponta=(preso?4:rio?-64:-16)+v*13+abs(x)*27;
      mecha([[x*92,133,z*103+8],[x*108,84,z*116+8],[x*102,52,z*105],
         [x*93+8*v,23,z*89-2],[x*101+12*v,ponta,z*91-14]],
         18,10,[x,-.11,z],2,v*.6)
   }
   for(let faixa=0;faixa<2;faixa++)for(let i=-6;i<=6;i++){
      const a=i*.237+(faixa?.115:0),x=sin(a),z=-cos(a),v=sin(17*i+.3);
      const l=rio?53:atlas?-12:0,alto=faixa===1;
      const ponta=(alto?75:6)+abs(x)*34+v*16-l;
      const f=(alto?1.16:1.03)+(atlas?.09:0);
      const p=[[x*31,227,z*56+15],[x*94,alto?220:167,z*105],
        [x*116*f,alto?164:80,z*128*f],[x*119*f+v*12,ponta+24,z*132*f],
        [x*(130+14*v)*f+v*13,ponta,z*(135+14*v)*f]];
      if(preso){
         p[2]=[x*111,alto?176:91,z*129];
         p[3]=[x*75,alto?196:125,-129];p[4]=[x*39,178,-165]
      }
      mecha(p,alto?34:27,alto?18:16,[x,.14,z],alto?1:2,.32*v)
   }
 }
 for(const k of [-1,1]){
   if(!touca){
      mecha([[k*79,180,64],[k*103,146,54],[k*108,117,42],[k*109,93,15],[k*103,74,-6]],23,13,[k,.12,.28],1,k*.3);
      mecha([[k*66,159,61],[k*104,132,37],[k*114,109,12],[k*111,68,-21],[k*119,44,-34]],18,10,[k,0,0],1,-k*.24);
      for(let i=0;i<4;i++){
         const z=76-i*32,h=222-i*18,desvio=(atlas?28:0)+i*3;
         mecha([[k*19,235,0],[k*81,h+3,z],[k*115,h-34,z-9],[k*(146-i*2),h-64+desvio,z-55],[k*(162-i*3),h-52+desvio,z-92]],
           31-i,16,[k,.42,.4],1,-k*.53)
      }
   }
   const fim=rio?-54:atlas?46:15;
   mecha([[k*62,168,85],[k*89,126,87],[k*97,86,73],[k*91,fim+32,74],[k*(rio?108:78),fim,83]],17,10,[k,.1,.61],1,k*.32);
   mecha([[k*71,135,65],[k*106,101,57],[k*119,68,35],[k*130,56,7]],12,8,[k,0,.61],1,k*.5,true);
 }
 if(!touca){
   // Raiz inclinada e uma franja central assimétrica. Preservar o vão dos olhos.
   const d=rio||preso?1:-1;
   const franja=(p,w,h,t=0,leve=false)=>mecha(p.map(([x,y,z])=>[x*d,y,z]),w,h,[0,.42,1],0,t*d,leve);
   if(preso){
      for(let i=-3;i<=3;i++){
         const x=i*22,v=sin(i*14);
         franja([[x*.92,132+abs(x)*.12,95-abs(x)*.27],[x*.95-7,166+v*6,141-abs(x)*.36],[x-18,212+v*8,138-abs(x)*.43],
             [x-9,257-abs(x)*.41,65],[x*.91,245-abs(x)*.35,-65],[x*.49,194,-148]],27,18,.37)
      }
      franja([[-19,199,89],[-43,196,138],[-63,137,133],[-74,85,118],[-63,51,114]],19,12,-.51);
      franja([[23,179,91],[49,175,125],[63,117,124],[77,73,109]],9,8,.66);
      franja([[-42,203,100],[-28,177,151],[-31,137,147],[-43,106,139]],7,5,.21,true)
   }else if(!atlas){
      franja([[-37,219,40],[-31,239,104],[-11,191,139],[-2,125,151],[12,rio?90:70,149]],23,14,-.28);
      franja([[-39,211,11],[-5,251,82],[38,211,125],[76,160,123],[101,132,81]],35,15,.42);
      franja([[-29,217,58],[-6,215,131],[23,169,148],[53,130,134],[75,87,106]],19,11,.37);
      franja([[-31,221,68],[-54,209,121],[-72,162,129],[-104,124,94],[-136,133,57]],31,15,-.4);
      franja([[-35,198,79],[-49,153,130],[-47,122,136],[-63,rio?66:91,125]],14,9,.14);
      franja([[-12,201,110],[5,156,153],[21,124,142],[37,99,134]],7,5,.44,true);
      franja([[18,210,106],[61,194,122],[109,163,82],[142,180,55]],13,9,-.37,true);
      franja([[-31,187,112],[-18,160,147],[-15,121,147],[-23,98,139]],7,5,.35,true);
   }else{
      for(let j=-3;j<=3;j++){
         const x=j*27;
         franja([[x*.69,123+abs(x)*.24,93-abs(x)*.26],[x*.79,161+abs(x)*.19,138-abs(x)*.26],[x*.91,213,118-abs(x)*.23],[x*1.07,269-abs(x)*.44,48],[x*1.19,260-abs(x)*.43,-44],[x*1.41,263-abs(x)*.52,-111]],27,24,-.32)
      }
      franja([[-37,228,79],[-34,212,128],[-51,140,134],[-42,90,143]],17,10,-.54)
   }
   // Mechas soltas no topo recortam a silhueta de perfil.
   for(let i=-3;i<=3;i++){
      const x=i*24;
      mecha([[x*.44,221,51],[x*.91,247-abs(x)*.2,13],[x*1.2+15,249-abs(x)*.21,-62],[x*1.36+16,202-abs(x)*.11,-137],[x*1.52+11,188+13*sin(i*9),-177]],
          27,17,[x*.005,1,-.34],1,.33*sin(i))
   }
   mecha([[2,234,68],[32,262,57],[81,256,28],[96,270,8]],11,8,[0,1,.36],0,.47,true)
 }
 if(preso&&!touca){
   for(let i=-3;i<=3;i++){
      const x=i*12,v=sin(i*13.92);
      mecha([[x*.4,180,-137],[x*.75,202,-211],[x,135,-267+v*19],[x*1.12+14,36+v*12,-281+v*23],
         [x*1.37+26,-34+v*11,-283+v*27],[x*1.42+25+v*19,-82+abs(x)*.98,-302+v*32]],19,13,[x*.02,.2,-1],3,.49*sin(i))
   }
   const anel=new T.Mesh(new T.TorusGeometry(35*s,7*s,10,36),new T.MeshBasicMaterial({color:0xd8a253}));
   anel.position.set(0,184*s,-170*s);b.juntas.Head.add(anel)
 }
 for(const [grupo] of b.mechas){
    grupo.traverse(o=>{
       if(!o.isMesh)return;
       const a=o.geometry.attributes.position,m=new T.BufferAttribute(new Float32Array(4*a.count),4);
       const fase=3.1+(ordem++*.618)%.87;
       for(let i=0;i<a.count;i++)m.setXYZW(i,sin(i%14*PI/7),max(0,min(1,(.06-a.getY(i))/.49)),fase,31);
       o.geometry.setAttribute('acabamento',m)
    })
 }
 const g=new T.BufferGeometry();
 for(const [chave,dados,n] of [['position',pos,3],['normal',norm,3],['color',tons,3],['acabamento',uv,4]])g.setAttribute(chave,new T.Float32BufferAttribute(dados,n));
 g.setIndex(tri.concat(longe));g.setDrawRange(0,tri.length);
 b.juntas.Head.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true})))
}
module.exports={pentear}
