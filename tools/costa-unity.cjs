// Acabamento do ambiente no conversor. As dimensões navegáveis continuam sendo as do RPG.
const T=global.THREE;
const {PI,sin,cos,abs,hypot}=Math;
const cubo=new T.BoxGeometry(),cilindro=new T.CylinderGeometry(1,1,1,12),esfera=new T.SphereGeometry(1,10,7);
const fuligem=0x394355,bronze=0xcc8e43,castanho=0x714136;

// Leques de folhas dobradas. As nervuras têm uma cor própria e não giram junto com a câmera.
function ramalhete(){
 const vertices=[],cores=[],normais=[],indices=[];
 for(let j=0;j<10;j++){
    const a=j*2.39996,r=.29+.13*sin(j*56),c=cos(a),s=sin(a),base=vertices.length/3;
    for(const [x,y,z,luz] of [[.08,.02,0,.55],[.51,.045,.15,.92],[.61,.105,0,1.18],[.48,.057,-.15,.84],[1,-.078,0,1.36]]){
       vertices.push(r*(x*c-z*s),y+.077*cos(j)*x,r*(x*s+z*c));
       const brilho=luz*(.91+.19*sin(j*31));
       cores.push(brilho*.79,brilho*.73,brilho*.61);
       normais.push(c*.56,.828,s*.56)
    }
    for(const i of [0,1,2,0,2,3,1,4,2,2,4,3])indices.push(base+i)
 }
 const g=new T.BufferGeometry();
 for(const [nome,dados] of [['position',vertices],['color',cores],['normal',normais]])g.setAttribute(nome,new T.Float32BufferAttribute(dados,3));
 g.setIndex(indices);return g
}
const ramo=ramalhete();
// A primeira linha de cada pano é a costura que fica presa ao suporte.
function pano(colunas,linhas,ponto){
 const g=new T.PlaneGeometry(1,1,colunas,linhas),a=g.attributes;
 for(let i=0;i<a.position.count;i++){
    const u=a.uv.getX(i),v=1-a.uv.getY(i);
    a.position.setXYZ(i,...ponto(u,v))
 }
 g.computeVertexNormals();return g
}
const flanela=pano(8,12,(u,v)=>[(2*u-1)*(1-.992*v),v-.5,0]);
const estandarte=pano(12,18,(u,v)=>[u-.5,.5-v*(1-.21*abs(2*u-1)),.035*sin(PI*4*u)*v]);
const bandeira=pano(12,24,(u,v)=>[v-.5,.5-u,0]);
const toldo=pano(5,9,(u,v)=>[u-.5,-.52*sin(PI*v),v-.5]);
const saia=pano(9,7,(u,v)=>[u-.5,.5-v*(1+.33*sin(PI*u)),0]);
// Hastes curvadas com uma dobra no meio, mantendo as sementes e a altura da ilha.
function capim(){
 const p=[],cor=[],t=[];
 for(let j=0;j<10;j++){
    const a=2.39996*j,c=cos(a),s=sin(a),h=.82+.235*sin(7*j+.1),r=.44+.26*cos(j*7);
    const w=.084+.027*sin(5*j),b=p.length/3;
    for(const [x,y,z,l] of [[-w,-.17,0,.69],[w,-.17,0,.75],[-w*.72,h*.63,.096,.91],[w*.72,h*.63,.096,1],[.044,h,.36,1]]){
       p.push(s*(r+z)+x*c,y,c*(r+z)-x*s);cor.push(l,l,l)
    }
    t.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(cor,3));
 g.setIndex(t);g.computeVertexNormals();return g
}
const relva=capim();
// Estratos esculpidos ao redor do mesmo volume de colisão.
const pedra=new T.DodecahedronGeometry(1,2);
{
 const p=pedra.attributes.position;
 for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const veio=sin(11*x+3*z)+.64*cos(14*z-3*x);
    const r=.96+.058*veio+.04*sin(11*y+z);
    p.setXYZ(i,x*r+.113*y,y*(1.03-.105*y*y)+.035*veio,z*r)
 }
 pedra.computeVertexNormals();
 const n=pedra.attributes.normal;
 for(let i=0;i<p.count;i++){
    const v=new T.Vector3().fromBufferAttribute(n,i).lerp(new T.Vector3().fromBufferAttribute(p,i),.63).normalize();
    n.setXYZ(i,v.x,v.y,v.z)
 }
}
function superficie(g,t){
 if(t===16&&g.type==='DodecahedronGeometry')return pedra;
 return t===10?flanela:t===22?toldo:t===23?saia:g
}
function arquitetura(id,ilha,cena,lote){
 const foosha=id==='east-foosha',corpo=new Map(),q=new T.Quaternion(),luzes=[];
 let eixo=null;
 // O moinho do porto fica acima da cumeeira. As pás giram no eixo inteiro em vez de oscilar separadas.
 if(foosha){
    const motor=cena.children.find(o=>o.isGroup&&o.children.length===5&&abs(o.position.x+16)<.1);
    if(motor){
       motor.position.y+=5.28;
       eixo={x:motor.position.x,y:motor.position.y,z:motor.position.z};
       motor.scale.setScalar(1.12);
       motor.traverse(o=>o.userData.helice=true);
       motor.updateMatrixWorld(true)
    }
 }
 function peca(g,t,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const k=[g.id,t,Math.floor(x/34),Math.floor(z/34)].join('/');
    if(!corpo.has(k))corpo.set(k,lote(g,t));
    q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
    const tinta=new T.Color(c);
    corpo.get(k).push([x,y,z,q.x,q.y,q.z,q.w,w,h,d,tinta.r,tinta.g,tinta.b]);
 }
 const pilar=(t,c,x,y,z,r,h)=>peca(cilindro,t,c,x,y,z,r,h,r);
 const caixa=(t,c,...a)=>peca(cubo,t,c,...a);
 const enfeite=(t,c,x,y,z,r,h=r,d=r)=>peca(esfera,t,c,x,y,z,r,h,d);
 if(eixo){
    const {x,y}=eixo,z=-22;
    pilar(15,0xfbe3b6,x,y-2.5,z,2.04,6.4);
    pilar(11,castanho,x,y-4.67,z,3.15,.41);
    for(const v of [-3.61,-.16,.78])pilar(11,castanho,x,y+v,z,v<-1?3.18:2.38,.19);
    for(let j=0;j<24;j++){
       const a=PI*j/12;
       pilar(11,castanho,x+3.04*cos(a),y-4.12,z+3.04*sin(a),.081,1);
       if(j%3===0)caixa(13,0x20495b,x+2.03*sin(a),y-2.12,z+2.03*cos(a),.66,1.04,.24,0,a)
    }
    const telhado=new T.ConeGeometry(2.71,3.89,24);
    peca(telhado,12,0xc55237,x,y+2.72,z,1,1,1);
    pilar(11,castanho,x,y+5.02,z,.096,2.33);
    enfeite(0,bronze,x,y+6.17,z,.17);
    peca(bandeira,20,0xcb5631,x+1.13,y+5.47,z,2.22,.81,1)
 }
 // Lanternas de metal recortado, suportes e cordões de folhas e flores junto às entradas.
 if(ilha.portas.length){
    for(const z of [20,12,-6,-22])for(const lado of [-1,1]){
       const x=lado*4.7,y=ilha.nivel(x,z);
       for(const [a,r,h,c] of [[.15,.196,.54,fuligem],[.49,.168,.09,bronze],[.66,.108,.36,fuligem],[.92,.129,.058,bronze],[2.35,.256,.086,fuligem],[2.98,.287,.095,fuligem],[3.08,.194,.105,bronze],[3.17,.113,.12,fuligem]])pilar(0,c,x,y+a,z,r,h);
       for(let i=0;i<5;i++)pilar(0,fuligem,x+.193*sin(i*1.257),y+2.68,z+.193*cos(i*1.257),.017,.59);
       const u=x+lado*.39;
       suporte(u,y,z,lado);
       function suporte(u,y,z,l){
          caixa(0,fuligem,u,y+2.27,z,.82,.074,.077);
          caixa(0,bronze,u-.088*l,y+2.024,z,.74,.066,.069,0,0,l*.622);
          for(const w of [-1,1])caixa(0,fuligem,u+w*.17,y+2.09,z,.028,.44,.036);
          caixa(0,bronze,u,y+1.93,z,.86,.054,.066);
          peca(estandarte,19,0x11627a,u,y+1.38,z,.78,1.1,1);
          for(const d of [-1,1])enfeite(0,bronze,u+d*.425,y+1.93,z,.052)
       }
    }
    for(const [j,{x,z}] of ilha.portas.entries()){
       if(id==='east-baratie')break;
       const y=ilha.nivel(x,z),face=z-1.33;
       for(const lado of [-1,1]){
          const u=x+lado*(j<2?2.24:1.99);
          caixa(11,castanho,u,y+.452,face+.38,1.88,.62,.59);
          caixa(0,0xd49a62,u,y+.776,face+.38,1.97,.11,.69);
          for(let b=0;b<7;b++){
             const xx=u+.25*(b-3),yy=y+.81+.06*cos(37*b),zz=face+.48+sin(b)*.077;
             peca(ramo,7,0x669d4e,xx,yy,zz,.933,.73,.91,0,b);
             enfeite(0,[0xff7253,0xffc035,0xffe5c4,0xe87389][(j+b)%4],xx,yy+.071,zz,.125,.118,.133)
          }
       }
    }
 }

 function classificar(tag,g,v,q,s,t){
    const {x,y,z}=v;
    if(eixo&&abs(x+16)<.1&&abs(z+22)<.1&&y>10&&tag!=='tronco')v.y+=5.28;
    if(tag==='rocha')return 16;
    if(tag==='tronco'&&s.y>1.5&&s.x<3)return 21;
    if(tag==='copa')return 2;
    if(tag==='frondes')return 17;
    if(tag==='folha'&&s.z<.08)return 10;
    if(tag==='bloco'){
       if(abs(s.x-.47)<.002&&abs(s.z-2.17)<.002)return 22;
       if(abs(s.x-.467)<.002&&abs(s.z-.11)<.002)return 23;
       if(t.b>.121&&t.b<.18&&t.r<.03&&t.g<.09&&s.z<.1)return 13;
       if(s.z>3.3&&s.y<.27&&abs(q.z)>.2)return 12;
       if(s.z>3.3&&s.x>1.65&&t.r>.33&&t.g>.21)return 15;
       if(t.r>.066&&t.r>t.g*1.4&&t.g<.3&&t.b<t.g*1.12)return 11;
       if(t.r<.19&&t.b<.15)return 11
    }
    if(tag==='poste'&&t.r>.94&&t.g>.42&&t.g<.64&&t.b<.16){
       luzes.push({x,y,z});return 14
    }
    return tag==='tronco'||tag==='poste'&&t.r<.41?11:0
 }
 return {luzes,eixo,classificar}
}
module.exports={ramo,arquitetura,superficie,relva};
