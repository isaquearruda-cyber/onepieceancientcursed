// Texturas periódicas locais. A mesma amostra combina grão, manchas e relevo em diferentes escalas.
window.Materiais=(()=>{
 const T=THREE,{floor,sin,cos,PI}=Math;
 function mapa(){
    const n=256,rgba=new Uint8Array(n*n*4);
    let s=71716;
    const rng=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
    const campos=[8,32,128].map(r=>{
       const pts=Float32Array.from({length:r*r},rng);
       const l=(x,y)=>pts[(y%r)*r+x%r],curva=x=>x*x*(3-2*x);
       return (x,y)=>{
          x*=r/n;y*=r/n;
          const i=floor(x),j=floor(y),u=curva(x-i),v=curva(y-j);
          return (l(i,j)*(1-u)+l(i+1,j)*u)*(1-v)+(l(i,j+1)*(1-u)+l(i+1,j+1)*u)*v
       }
    });
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
       const k=(j*n+i)*4;
       for(let v=0;v<3;v++)rgba[k+v]=255*campos[v](i,j);
       rgba[k+3]=rng()*255
    }
    const t=new T.DataTexture(rgba,n,n);
    t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
    return t
 }
 function preparar(q,piso='terra'){
    const ruido={value:mapa()},reloj={value:0},iluminacao={value:1};
    const tintas=new Map();
    function pintar(mat,tipo){
       mat.customProgramCacheKey=()=>tipo==='terra'?tipo+piso:tipo;
       mat.onBeforeCompile=shader=>{
          Object.assign(shader.uniforms,{trama:ruido,vento:reloj,solAlto:iluminacao});
          const move=tipo==='folha'||tipo==='moita'||tipo==='copa';
          shader.vertexShader='varying vec3 praia; varying vec3 detalhe; uniform float vento;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
              #include <begin_vertex>
              detalhe=position;
              vec4 globalPos=vec4(position,1.);
              #ifdef USE_INSTANCING
                globalPos=instanceMatrix*globalPos;
              #endif
              praia=(modelMatrix*globalPos).xyz;
              ${move?`float onda=sin(praia.x*.48+praia.z*.32+vento*1.91)+.41*sin(praia.z*1.28+vento*3.54);
              transformed.x+=onda*${tipo==='copa'?'.023*(.85+position.y)':'.36*max(0.,position.y+.5)'};
              transformed.z+=.01*onda;`:''}
          `);
          if(tipo==='terra'){
             shader.vertexShader='attribute float trilho; varying float rua;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrua=trilho;');
             shader.fragmentShader='varying float rua;\n'+shader.fragmentShader
          }
          const textura=tipo==='terra'?`
             vec4 grama=texture2D(trama,praia.xz*.095);
             vec4 grao=texture2D(trama,praia.xz*.51);
             float solo=clamp(2.4*(diffuseColor.r-diffuseColor.g)+.32,0.,1.);
             float contato=texture2D(sombraSolo,(praia.xz+vec2(128.,115.))/212.).r;
             float manchas=dot(grama.rgb,vec3(.51,.31,.18));
             diffuseColor.rgb*=.69+.48*manchas+.29*(grao.b-.45)+.12*(grao.a-.5);
             float sombra=mix(contato*contato,contato,smoothstep(.32,.77,grama.g+.29*grao.g));
             diffuseColor.rgb*=mix(vec3(.33,.46,.69),vec3(1.),sombra);
             diffuseColor.rgb*=.83+.22*smoothstep(.23,.62,grama.r+.28*grama.g);
             diffuseColor.rgb+=mix(vec3(.026,.038,.004),vec3(.086,.056,.021),solo)*smoothstep(.58,.83,grao.g);
             diffuseColor.rgb*=mix(vec3(.57,.69,.79),vec3(1.),smoothstep(.08,1.4,praia.y));
             ${piso==='tabuas'?`
             vec2 tabua=praia.xz*vec2(.25,1.86);
             tabua.x+=fract(floor(tabua.y)*.431);
             vec2 sulco=abs(fract(tabua)-.5);
             float madeira=1.-smoothstep(.464,.488,max(sulco.x,sulco.y));
             diffuseColor.rgb*=.69+.36*madeira+.13*grao.g;
             `:piso==='pedra'?`
             vec2 ladrilho=praia.xz*vec2(1.46,2.39)+grama.rg*.095;
             ladrilho.x+=.5*mod(floor(ladrilho.y),2.);
             vec2 quina=abs(fract(ladrilho)-.5);
             float distBorda=length(max(quina-.315,vec2(0.)));
             float junta=smoothstep(.119,.172,distBorda);
             float pedra=texture2D(trama,(floor(ladrilho)+.5)/256.).g;
             float relevoPiso=.79+pedra*.28+.18*smoothstep(.065,.121,distBorda)-.59*junta;
             float trilha=smoothstep(.25,.91,rua+grama.g*.27-.14)*(1.-smoothstep(19.,34.,length(praia.xz)));
             diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*relevoPiso+vec3(.044,.045,.041)*(1.-junta),trilha);
             `:''}
             diffuseColor.rgb*=.91+.18*smoothstep(.16,.63,texture2D(trama,praia.xz*.004+vento*.00065).r);
          `:tipo==='copa'?`
             vec2 uv=vec2(praia.x*.62+praia.z*.43,praia.y-.33*praia.x+.46*praia.z);
             vec4 camada=texture2D(trama,uv*.21);
             vec4 fino=texture2D(trama,uv.yx*.54);
             float folha=dot(camada.rgb,vec3(.24,.48,.28))+.32*(fino.g-.5);
             float luzFolha=smoothstep(-.58,.81,detalhe.y+(folha-.5)*1.67);
             diffuseColor.rgb*=mix(vec3(.17,.356,.51),vec3(1.41,1.21,.78),luzFolha)*(.65+.49*folha);
             diffuseColor.rgb+=vec3(.143,.158,.044)*smoothstep(.56,.71,folha)*luzFolha;
             float limbo=abs(dot(normalize(vNormal),normalize(vViewPosition)));
             if(limbo<.72-folha*.95)discard;
          `:move?`
             diffuseColor.rgb*=mix(vec3(.18,.32,.39),vec3(1.57,1.3,.87),smoothstep(-.47,.4,detalhe.y));
          `:`
             vec2 uv=(abs(normalize(vNormal).y)>.77?praia.xz:vec2(praia.x+praia.z,praia.y));
             vec4 gr=texture2D(trama,uv*vec2(.088,.34));
             float fibra=texture2D(trama,vec2(uv.x*.06,uv.y*.53+gr.r*.028)).g;
             ${tipo==='tronco'?`vec2 casca=vec2(atan(detalhe.x,detalhe.z),praia.y);
             float vertical=texture2D(trama,casca*vec2(.23,.018)).g;
             fibra=vertical;
             diffuseColor.rgb*=.67+.51*vertical+.114*sin(21.*casca.x+gr.g*3.);`:''}
             diffuseColor.rgb*=(.786+.15*gr.g+.21*fibra+.11*(gr.a-.5))*(.943+.13*gr.r);
             diffuseColor.rgb*=mix(.78,1.,smoothstep(-.5,.28,detalhe.y));
             ${tipo==='bloco'?`float vidro=step(diffuseColor.r,.04)*step(.101,diffuseColor.b)*step(diffuseColor.g,.164);
             vec3 canto=smoothstep(vec3(.467),vec3(.499),abs(detalhe));
             float aresta=max(0.,canto.x+canto.y+canto.z-1.);
             diffuseColor.rgb*=1.+aresta*mix(-.115,.18,smoothstep(-.25,.3,detalhe.y));
             diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.92,.81,.187)*(.8+.34*gr.r),vidro*(1.-smoothstep(.26,.74,solAlto)));`:''}
          `;
          shader.fragmentShader='varying vec3 praia; varying vec3 detalhe; uniform sampler2D trama; uniform sampler2D sombraSolo; uniform float vento; uniform float solAlto;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+textura);
          if(tipo==='terra')shader.uniforms.sombraSolo={value:oclusao}
       };return mat
    }
    function material(k){
       if(!tintas.has(k)){
          const m=new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:false});
          tintas.set(k,['copa','folha','moita','tronco','bloco','poste','rocha'].includes(k)?pintar(m,k):m)
       }
       return tintas.get(k)
    }
    let oclusao;
    function sombras(obst){
       const n=q>0?512:256,buffer=new Uint8Array(n*n);buffer.fill(255);
       const f=n/212;
       for(const a of obst){
          if(a.copa){
             // Meia-sombra das copas também nos aparelhos sem mapa de sombras.
             const cx=f*(a.x+128+a.copa*.314),cy=f*(a.z+115-a.copa*.247),r=f*a.copa*.56;
             for(let j=Math.max(0,floor(cy-r));j<Math.min(n,cy+r);j++)
             for(let i=Math.max(0,floor(cx-r));i<Math.min(n,cx+r);i++){
               const u=((i-cx)**2+(j-cy)**2)/(r*r);
               if(u<1)buffer[j*n+i]=Math.min(buffer[j*n+i],255*(.31+.69*u*u))
             }
          }
          const x=f*(a.x+128),y=f*(a.z+115),w=f*(a.w||a.r*1.64+.18),h=f*(a.d||a.r*1.64+.18);
          for(let j=Math.max(0,floor(y-h-3*f));j<Math.min(n,y+h+3*f);j++)
          for(let i=Math.max(0,floor(x-w-3*f));i<Math.min(n,x+w+3*f);i++){
             const v=a.w?Math.hypot(Math.max(0,Math.abs(x-i)-w),Math.max(0,Math.abs(y-j)-h))/f:Math.hypot((x-i)/w,(y-j)/h);
             buffer[j*n+i]=Math.min(buffer[j*n+i],255*(1-Math.exp(-.81*v*v)))
          }
       }
       oclusao=new T.DataTexture(buffer,n,n,T.RedFormat);
       oclusao.minFilter=oclusao.magFilter=T.LinearFilter;oclusao.needsUpdate=true
    }
    const pos=[],idx=[];
    for(let j=0;j<9;j++){
       const a=j*2.3999,x=sin(a),z=cos(a),r=.35+j*.081,b=pos.length/3;
       pos.push(r*x-.12*z,-.5,r*z+.12*x,r*x+.12*z,-.5,r*z-.12*x,x*(r+.19),.04,z*(r+.19),x*(r+.48),.51-.15*cos(j*2),z*(r+.48));
       idx.push(b,b+1,b+2,b+2,b+1,b+3)
    }
    const moita=new T.BufferGeometry();moita.setAttribute('position',new T.Float32BufferAttribute(pos,3));moita.setIndex(idx);moita.computeVertexNormals();
    return {moita,sombras,material,pintar,ruido,atualizar(t,dia){reloj.value=t;iluminacao.value=dia}}
 }
 return {preparar}
})();
