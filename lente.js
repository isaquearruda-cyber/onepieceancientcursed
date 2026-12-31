// A cena, a iluminação e a fotografia usam a mesma saída. As camadas da interface ficam sempre nítidas.
window.LenteCosta=(render,cena,camera,qualidade)=>{
 const T=THREE,gl=render.getContext();
 const direto=()=>render.render(cena,camera);
 if(qualidade<2||!render.capabilities.isWebGL2||!gl.getExtension('EXT_color_buffer_float'))return direto;
 const imagem=new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
 });
 // No alvo intermediário o antialias do canvas não alcança a cena.
 // Reservar multiamostragem para a qualidade Ultra e dispositivos compatíveis.
 if(qualidade===3&&gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES).includes(4))imagem.samples=4;
 const halo=new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:T.HalfFloatType});
 const plano=new T.PlaneGeometry(2,2),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const passo=new T.Vector2(),dim=new T.Vector2();
 const u={foto:{value:imagem.texture},zeta:{value:imagem.depthTexture},luz:{value:halo.texture},px:{value:passo},dist:{value:new T.Vector2(camera.near,camera.far)}};
 function tela(fragmentShader){
    const material=new T.ShaderMaterial({uniforms:u,defines:{ULTRA:qualidade===3?1:0},depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'varying vec2 v;uniform sampler2D foto,zeta,luz;uniform vec2 px,dist;\n'+fragmentShader});
    const objeto=new T.Mesh(plano,material);objeto.frustumCulled=false;return objeto
 }
 const reflexos=tela(`
    vec3 brilho(vec2 p){
      vec3 c=texture2D(foto,p).rgb;
      float y=dot(c,vec3(.23,.67,.1));
      return min(c,vec3(3.))*smoothstep(.62,1.34,y);
    }
    void main(){
      vec2 d=px*1.56;
      gl_FragColor=vec4(.25*(brilho(v+d)+brilho(v-d)+brilho(v+vec2(d.x,-d.y))+brilho(v+vec2(-d.x,d.y))),1.);
    }`);
 const tratamento=tela(`
    float profundidade(vec2 p){
      return dist.x*dist.y/(dist.y-texture2D(zeta,p).x*(dist.y-dist.x));
    }
    // Amostras em pares para atenuar a sombra sobre superfícies planas inclinadas.
    float contato(vec2 d,float z){
       vec2 delta=z-vec2(profundidade(v+d),profundidade(v-d));
       vec2 peso=smoothstep(vec2(.012),vec2(.125),delta)*(1.-smoothstep(vec2(.18),vec2(.85),delta));
       return (peso.x+peso.y)*smoothstep(.004,.07,delta.x+delta.y);
    }
    vec3 cor(vec2 p){return texture2D(foto,p).rgb;}
    void main(){
      vec3 c=cor(v),a=cor(v+vec2(px.x,0.)),b=cor(v-vec2(px.x,0.)),s=cor(v+vec2(0.,px.y)),t=cor(v-vec2(0.,px.y));
      vec3 y=vec3(.2126,.7152,.0722);
      float claro=dot(c,y);
      vec3 media=(a+b+s+t)*.25;
      float subpixel=abs(claro-dot(media,y));
      float contraste=max(abs(dot(a-b,y)),abs(dot(s-t,y)));
      // Seguir o contorno em vez de desfocar os detalhes dos dois lados.
      vec2 gradiente=vec2(dot(a-b,y),dot(s-t,y));
      vec2 tangente=vec2(-gradiente.y,gradiente.x)/max(.001,length(gradiente));
      vec2 vizinho=px*tangente*.81;
      vec3 contorno=.5*(cor(v+vizinho)+cor(v-vizinho));
      c=mix(c,contorno,.71*smoothstep(.046,.29,contraste));
      c=mix(c,media,.32*smoothstep(.043,.233,subpixel));
      float z=profundidade(v);
      if(z<55.){
        vec2 d=px*clamp(.12/(z*px.y),2.5,17.);
        float o=contato(vec2(d.x,0.),z)+contato(vec2(0.,d.y),z)+contato(d*.53,z)+contato(d*vec2(-.53,.53),z);
        #if ULTRA
          o+=contato(d*vec2(.28,.095),z)+contato(d*vec2(-.095,.28),z);
          o*=.76;
        #endif
        c*=1.-min(.29,.074*o)*(1.-smoothstep(19.,45.,z));
        // Linha interna de espessura em pixels. Distância relativa para não
        // riscar as superfícies contínuas do piso e os objetos no horizonte.
        vec2 h=px*1.035;
        vec2 dx=vec2(h.x,0.),dy=vec2(0.,h.y);
        float viz=max(max(profundidade(v+dx),profundidade(v-dx)),
                      max(profundidade(v+dy),profundidade(v-dy)));
        float tinta=smoothstep(.052,.159,(viz-z)/max(1.,z))*(1.-smoothstep(9.,31.,z));
        c=mix(c,c*vec3(.54,.515,.636),tinta);
      }
      vec2 r=px*5.8;
      vec3 brilho=texture2D(luz,v).rgb*2.;
      brilho+=texture2D(luz,v+r).rgb+texture2D(luz,v-r).rgb;
      r.x=-r.x;
      brilho+=texture2D(luz,v+r).rgb+texture2D(luz,v-r).rgb;
      c+=brilho*.033;
      float valor=dot(c,y);
      // Cor nas penumbras, luz dourada nas altas luzes e compressão suave
      // mantendo a diferença entre céu, nuvem e reflexos no metal.
      c=mix(vec3(valor),c,1.105);
      c*=mix(vec3(.88,1.023,1.146),vec3(1.111,1.037,.951),smoothstep(.078,.51,valor));
      c+=vec3(.003,.005,.011)*(1.-smoothstep(.004,.14,valor));
      vec2 borda=v-.5;
      c*=1.-.19*dot(borda,borda);
      vec3 altas=max(vec3(0.),c-.686);
      c=min(max(c,vec3(0.)),vec3(.686))+altas/(1.+3.18*altas);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`);
 let ativo=true;
 return ()=>{
    if(!ativo)return direto();
    render.getDrawingBufferSize(dim);
    if(imagem.width!==dim.x||imagem.height!==dim.y){
       imagem.setSize(dim.x,dim.y);halo.setSize(Math.max(1,dim.x>>2),Math.max(1,dim.y>>2));
       passo.set(1/dim.x,1/dim.y);
       for(const alvo of [imagem,halo]){
         render.setRenderTarget(alvo);
         if(!gl.isContextLost()&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)ativo=false
       }
       render.setRenderTarget(null);
       if(!ativo){imagem.dispose();halo.dispose();return direto()}
    }
    render.setRenderTarget(imagem);direto();
    render.setRenderTarget(halo);render.render(reflexos,ortho);
    render.setRenderTarget(null);render.render(tratamento,ortho)
 }
};
