mergeInto(LibraryManager.library,{
  MareChegar:function(local,portos,linhas,id,hora,nivel,capa){
    if(!window.MareUI)return 0;
    try{
      window.MareUI.abrir(JSON.parse(UTF8ToString(local)),JSON.parse(UTF8ToString(portos)).portos,JSON.parse(UTF8ToString(linhas)).lista,UTF8ToString(id),hora,nivel,capa);
      return 1;
    }catch(e){console.error(e);return 0}
  },
  MareDano:function(x,y,dano,tipo){if(window.MareUI&&window.MareUI.dano)window.MareUI.dano(x,y,dano,tipo)},
  MareSair:function(){if(window.MareUI)window.MareUI.fechar()},
  MareQuadro:function(x,z,yaw,vida,energia,marcos,menu,toque,hora,nivel,alvo,px,py,hp,risco,tipo,aviso,manto,rumo,retrato){
    window.MareUI.quadro(x,z,yaw,vida,energia,marcos,menu,toque,hora,nivel,UTF8ToString(alvo),px,py,hp,risco,tipo,UTF8ToString(aviso),manto,rumo,retrato);
  }
});
