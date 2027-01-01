using UnityEngine;
namespace Mare {
public partial class Ilha {
    int toque=-1;
    bool guardaTela;
    Vector3 orientacaoGolpe;
    Vector2 centroToque;
    Vector2 analogico;
    void Controles(){
        Vector2 d=Vector2.zero;
        if(Input.GetKey(KeyCode.W)||Input.GetKey(KeyCode.UpArrow))d.y++;
        if(Input.GetKey(KeyCode.S)||Input.GetKey(KeyCode.DownArrow))d.y--;
        if(Input.GetKey(KeyCode.D)||Input.GetKey(KeyCode.RightArrow))d.x++;
        if(Input.GetKey(KeyCode.A)||Input.GetKey(KeyCode.LeftArrow))d.x--;
        if(Input.touchCount>0)toqueAtivo=true;
        else if(d.sqrMagnitude>.01f||Input.GetMouseButtonDown(0))toqueAtivo=false;
        if(Input.touchCount==0){
            toque=-1;analogico=Vector2.zero;
            if(Input.GetMouseButton(0)||Input.GetMouseButton(1)){
                alvoYaw+=Input.GetAxisRaw("Mouse X")*2.2f;alvoPitch-=Input.GetAxisRaw("Mouse Y")*1.9f;
            }
        }
        for(int j=0;j<Input.touchCount;j++){
            var t=Input.GetTouch(j);
            if(!retrato&&t.phase==TouchPhase.Began&&t.position.x<Screen.width*.44f){centroToque=t.position;toque=t.fingerId;}
            if(toque==t.fingerId){
                analogico=Vector2.ClampMagnitude((t.position-centroToque)/(Screen.height*.123f),1);
                if(t.phase==TouchPhase.Canceled||t.phase==TouchPhase.Ended){analogico=Vector2.zero;toque=-1;}
            }else if(t.phase==TouchPhase.Moved&&t.position.y>Screen.height*.23f){
                alvoYaw+=t.deltaPosition.x*.17f;alvoPitch-=t.deltaPosition.y*.14f;
            }
        }
        d=Vector2.ClampMagnitude(d+analogico,1);
        if(Input.GetKeyDown(KeyCode.V))Retrato(!retrato);
        alvoZoom=retrato?Mathf.Clamp(alvoZoom-Input.mouseScrollDelta.y*.096f,.78f,2.65f):Mathf.Clamp(alvoZoom-Input.mouseScrollDelta.y*.37f,2.32f,9.1f);
        alvoPitch=Mathf.Clamp(alvoPitch,-18,63);
        if(Input.GetKeyDown(KeyCode.F))Fixar();
        if(Input.GetKeyDown(KeyCode.G))TrocarManto();
        var curso=Quaternion.Euler(0,yaw,0);
        if(foco!=null){
            var alvo=foco.Pos-pos;alvo.y=0;
            if(alvo.sqrMagnitude>.01f)curso=Quaternion.LookRotation(alvo);
        }
        direcao=curso*new Vector3(d.x,0,d.y);
        querCorrer=Input.GetKey(KeyCode.LeftShift)||analogico.magnitude>.94f;
        defesa=guardaTela||Input.GetKey(KeyCode.Q);
        if(Input.GetKeyDown(KeyCode.Space))Pular();
        if(Input.GetKeyDown(KeyCode.K))Rolar();
        if(Input.GetKeyDown(KeyCode.J))Golpear(false);
        if(Input.GetKeyDown(KeyCode.R))Golpear(true);
        if(Input.GetKeyDown(KeyCode.E))Falar();
    }
    void TrocarManto(){
        if(manto==null){Avisar("Este traje tem acessórios próprios");return;}
        exibirManto=!exibirManto;manto.ativo=exibirManto;
    }
    void Fixar(){
        if(foco!=null){foco=null;tempoDuelo=0;return;}
        float melhor=20;
        foreach(var a in atores){
            if(!a.hostil||a.vida<=0)continue;
            var d=a.Pos-pos;
            float peso=d.magnitude+2*(1-Vector3.Dot(d.normalized,cam.transform.forward));
            if(peso<melhor){melhor=peso;foco=a;}
        }
        if(foco==null)Avisar("Aproxime-se de um adversário");
        else ladoCamera=Vector3.Dot(foco.Pos-pos,cam.transform.right)>=0?1:-1;
    }
    void Falar(){
        if(perto!=null&&!perto.hostil)Avisar(perto.nome+" · "+perto.texto);
        else if(perto!=null)Golpear(false);
        else Avisar("Aproxime-se de um morador para conversar");
    }
    void Rolar(){
        if(energia<14||Time.time-esquiva<.68f||acao!=null)return;
        esquiva=Time.time;desvio=direcao.sqrMagnitude>.05f?direcao.normalized:eu.raiz.forward;energia-=14;
    }
    void Pular(){if(salto==0&&Time.time-esquiva>.44f)vertical=6.23f;}
    void CriarRastro(){
        var trilha=new GameObject("Rastro do golpe");
        trilha.transform.SetParent(eu.raiz,false);
        rastro=trilha.AddComponent<TrailRenderer>();
        rastro.emitting=false;rastro.time=.159f;rastro.minVertexDistance=.021f;
        rastro.sharedMaterial=vento;
        rastro.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
        rastro.receiveShadows=false;rastro.numCapVertices=4;rastro.numCornerVertices=4;
        rastro.endWidth=.006f;
        rastro.endColor=new Color(.09f,.57f,.92f,0);
    }
    void SeguirGolpe(bool forte){
        bool lamina=visual=="espadachim";
        string osso=lamina?"HandR":acao=="chute"?"FootL":acao=="direita"?"HandL":"HandR";
        var junta=eu.Junta(osso);
        rastro.emitting=false;rastro.Clear();
        if(!junta)return;
        rastro.transform.SetParent(junta,false);
        rastro.transform.localPosition=acao=="chute"&&!lamina?Vector3.forward*.14f:Vector3.down*(lamina?.36f:.13f);
        rastro.startWidth=(forte?.45f:lamina?.31f:.196f)*eu.raiz.localScale.y/.474f;
        rastro.startColor=forte?new Color(1,.5f,.08f,.98f):new Color(.18f,.85f,1,.91f);
    }
    void Golpear(bool forte){
        if(acao!=null){
            // Guarda um comando no fim da recuperação para não perder o próximo golpe entre quadros.
            if(inicio+eu.dados.clips[acao].duracao-Time.time<.19f){pedidoAte=Time.time+.22f;proximoForte=forte;}
            return;
        }
        pedidoAte=-1;
        if(Time.time-esquiva<.34f||forte&&energia<13)return;
        if(Time.time-inicio>1.24f)sequencia=0;
        acao=forte?"pesado":combo[sequencia++%4];
        inicio=Time.time;acertou=false;
        SeguirGolpe(forte);
        if(teste)Debug.Log("MARE_ACAO "+acao+" distancia "+Vector3.Distance(eu.origem,pos));
        if(forte)energia-=13;
        orientacaoGolpe=eu.raiz.forward;
        var alvoGolpe=foco??perto;
        if(alvoGolpe!=null&&alvoGolpe.hostil){
            if(foco==null&&Time.time>tempoDuelo)ladoCamera=Vector3.Dot(alvoGolpe.Pos-pos,cam.transform.right)>=0?1:-1;
            tempoDuelo=Time.time+1.52f;
            orientacaoGolpe=alvoGolpe.Pos-pos;
        }
    }
    void Acertar(){
        foreach(var a in atores){
            if(!a.hostil||a.vida<=0)continue;
            var d=a.Pos-pos;d.y=0;
            float alcance=(visual=="espadachim"?3.12f:2.37f)+(a.chefe?.95f:0);
            if(d.magnitude>alcance||Vector3.Dot(d.normalized,eu.raiz.forward)<.13f)continue;
            balanco=acao=="pesado"?.18f:.092f;
            if(teste)Debug.Log("MARE_ACERTO "+a.nome+" "+acao);
            int dano=acao=="pesado"?46:acao=="chute"?32:22;
            a.ultimoDano=Time.time;a.vida-=dano;
            var choque=a.Pos-d.normalized*.52f+Vector3.up*(a.chefe?1.51f:.93f);
            faiscas.Emitir(choque,d.normalized,acao=="pesado"?1.37f:.87f,false);
            abalo=cam.transform.right*(acao=="pesado"?.107f:.049f)+Vector3.up*.053f;
            MostrarDano(choque,dano,acao=="pesado"?1:0);
            for(int j=0;j<(acao=="pesado"?7:3);j++)Andar(a,d.normalized*.07f);
            if(a.vida<=0){a.raiz.gameObject.SetActive(false);a.proximo=Time.time+32;Avisar(a.nome+" derrotado");}
        }
    }
    void Vizinhos(float delta){
        perto=null;float melhor=3.36f;
        Vector4 perigo=Vector4.zero,sentido=Vector4.zero;
        float alerta=12;
        foreach(var a in atores){
            if(a==eu)continue;
            if(a.viajando>0){
                float fase=a.viajando*1.56f+Time.time*.27f;
                a.Pos=new Vector3(22*Mathf.Cos(fase),14+a.viajando+Mathf.Sin(fase*2),17+22*Mathf.Sin(fase));
                a.Olhar(new Vector3(-Mathf.Sin(fase),0,Mathf.Cos(fase)),delta);a.Animar("repouso",delta,20);continue;
            }
            if(a.vida<=0){
                if(Time.time<a.proximo)continue;
                a.vida=a.chefe?260:100;a.Pos=a.origem;a.impacto=-1;a.raiz.gameObject.SetActive(true);
            }
            float dist=(a.Pos-pos).magnitude;
            if(dist<melhor){melhor=dist;perto=a;}
            bool ataque=false,anda=false;
            if(a.hostil){
                float raio=a.chefe?3.07f:1.81f;
                bool ameaca=dist<9&&(pos-a.origem).sqrMagnitude<196;
                var d=(ameaca?pos:a.origem)-a.Pos;d.y=0;
                if(a.impacto>0){
                    ataque=true;
                    if(dist<alerta&&Time.time<a.impacto){
                        alerta=dist;perigo=new Vector4(a.Pos.x,a.Pos.z,raio+.57f,1-(a.impacto-Time.time)/.58f);
                        sentido=new Vector4(a.raiz.forward.x,a.raiz.forward.z,0,0);
                    }
                    if(Time.time>=a.impacto){
                        bool naFrente=Vector3.Dot(a.raiz.forward,(pos-a.Pos).normalized)>.08f;
                        if(dist<raio+.57f&&naFrente&&Time.time-esquiva>.39f&&salto<.87f){
                            int dano=defesa?3:a.chefe?26:15;
                            eu.vida-=dano;eu.ultimoDano=Time.time;
                            var choque=pos+(a.Pos-pos).normalized*.29f+Vector3.up*1.01f;
                            faiscas.Emitir(choque,(pos-a.Pos).normalized,.94f,defesa);
                            MostrarDano(choque,dano,defesa?2:3);
                            abalo=Vector3.up*(defesa?.029f:.092f);
                        }
                        a.impacto=-1;a.proximo=Time.time+1.24f;
                    }
                }else if(d.magnitude>(ameaca?raio:.24f)){
                    a.Olhar(d,delta);Andar(a,d.normalized*delta*(ameaca?2.61f:1.8f));anda=true;
                }else if(ameaca&&Time.time>=a.proximo){
                    a.Olhar(d,delta);a.impacto=Time.time+.58f;
                }
            }else if(dist<4.25f)a.Olhar(pos-a.Pos,delta);
            else if(dist<38&&a.nome!="Nara"){
                // Ida curta e volta ao posto em ritmos diferentes, respeitando os obstáculos.
                float fase=a.origem.x*2.68f-a.origem.z*1.56f;
                float ciclo=Mathf.Repeat(Time.time+fase,15.6f);
                float ang=fase+Mathf.Floor((Time.time+fase)/15.6f)*1.53f;
                var alvoLocal=a.origem;
                if(ciclo<7.7f)alvoLocal+=new Vector3(Mathf.Sin(ang),0,Mathf.Cos(ang))*3.2f;
                Vector3 d=alvoLocal-a.Pos;d.y=0;
                if(d.sqrMagnitude>.061f){
                    var ultima=a.Pos;
                    Andar(a,d.normalized*delta*1.36f);
                    anda=(a.Pos-ultima).sqrMagnitude>.000002f;
                    if(anda)a.Olhar(a.Pos-ultima,delta*.45f);
                }
            }
            if(dist>52)continue;
            float faseAtaque=ataque?Mathf.Clamp01((Time.time-a.impacto+.58f)*.76f):-1;
            float cadencia=a.hostil?1:anda?.43f:.95f+.14f*Mathf.Sin(a.origem.x*3.11f);
            a.Animar(ataque?"ataque":anda?"passo":"repouso",delta,dist,cadencia,faseAtaque);
        }
        Shader.SetGlobalVector(perigoId,perigo);Shader.SetGlobalVector(golpeId,sentido);
    }
}
}
