# Expedições em Ancient Cursed

## Testar movimento e equipamento

Abra a [ilha jogável](previas/bruma/Explorar.html) em um navegador com WebGL. Escolha Foosha, Drum ou Alabasta e alterne entre manhã, tarde, pôr do sol e noite. Use **WASD** para andar, **Shift** para correr, **J** para atacar e arraste para girar a câmera. No celular, use os comandos na tela. A demo é solo e offline. Trocar de ilha ou qualidade recarrega a ficha temporária. O jogo principal e o progresso da conta ficam separados da demonstração.

Arraste a divisão na [comparação de Foosha](previas/bruma/Comparar.html) para conferir a paisagem em sete cenas. As imagens usam a mesma câmera e a qualidade Alta em cada par.

No [mostruário 3D](previas/luz/Mostruario.html), escolha um personagem ou animal, gire a câmera e mude a luz. Para conferir as mudanças em imagens lado a lado, abra o [antes e depois](previas/luz/Comparar.html). Os dois arquivos funcionam offline.

Abra o [provador portátil](previas/mare/Provador.html) no navegador. Ele funciona offline. Escolha **Punhos livres**, arraste o personagem para vê-lo de lado e use **Correr** para conferir as passadas. Use **Parar** e acione **Atacar** quatro vezes em sequência para ver os dois punhos, o gancho e o chute. Depois compare com Tridente, Pistola dupla ou Martelo de guerra. As escolhas no provador ficam separadas da ficha.

A [prévia das animações](previas/ressaca/movimentos.mp4) foi renderizada em um cenário de teste com o modelo e os movimentos do jogo. As capturas de [Foosha](previas/ressaca/foosha.png) e do [Faroleiro da Névoa](previas/ressaca/faroleiro.png) mostram a câmera do jogo.

Em combate na ilha, pressione **F** para fixar a mira. Segurar **J** prepara o golpe e soltar executa o ataque. Use **R** para o golpe forte direto. Durante o preparo do inimigo, o círculo interno se expande até alcançar a borda no instante do ataque. Use **Q** para aparar ou **K** para esquivar. Saia da área roxa e salte sobre a onda azul.

No jogo, equipe uma peça no [inventário](inventario.html) e use Inspecionar em 3D. As peças do armazém usam as mesmas malhas no provador e nas mãos, ombros, torso ou cinto do personagem. Para falar com os moradores, aproxime-se, pressione **E** e escolha um destino.

A migração `20261229010000_visual_equipado.sql` habilita a exibição das peças catalogadas para os outros jogadores no convés e na costa. O servidor recebe somente os índices dos visuais equipados, sem usar esses campos para calcular bônus.

## Uma volta por Foosha

1. Com uma ficha ativa, abra [Explorar ilha](ilha.html?explorar). Use **WASD** ou as setas para andar, arraste para girar a câmera e use **Shift** para correr. No celular, arraste o controle de movimento e toque na ação que aparece perto de cada lugar.
2. Pressione **M** e escolha a taverna. Aproxime-se da porta, use **E**, caminhe até Dora e use **E** de novo. Em *Destino da vila*, a escolha vale para esse porto e fica salva na ficha. Para sair, volte à soleira ou pressione **Esc**.
3. No mapa, escolha *Explorar*. Aproxime-se dos três cristais. Use **E** em cada um para ler as pistas e registrar fragmentos da crônica. O terceiro permite entrar na câmara após descobrir os três.
4. Dentro da câmara, procure o cristal dourado, pise na base e siga a seta até o próximo. Use **Espaço** para saltar os feixes. Se for atingido, os selos já ativados permanecem acesos. Após o terceiro, aproxime-se do cofre e use **E**. Cada porto tem um cofre diário. O dia muda à meia-noite de Fortaleza.
5. Para ver um chefe, escolha *Chefe* no mapa. **F** fixa o alvo. **J** ataca, segurar **J** carrega e **R** aplica um ataque pesado. **Q** apara, **K** esquiva e **L** usa o poder. Pule o anel azul. Saia da área roxa antes do impacto. Alterne golpes para romper a guarda.
6. Em [Mar aberto](mundo.html), abra *Radar e pesca* e escolha *Gruta submersa*. Arraste, use as setas ou **WASD** para buscar a pérola e voltar ao barco. Bolhas repõem oxigênio e águas-vivas consomem ar. Personagens com uma fruta ativa podem usar o guincho nos naufrágios.
7. Em [Meu navio](navio.html), abra *Caminhar no convés*, chegue perto de uma estação e use **E**. *Serviços* abre os controles daquela sala. *Repelir abordagem* inicia uma defesa solo. Durante a travessia, os ocupantes continuam a bordo até a chegada.

## Navegação e combate naval

No mapa, os pontos de interesse mostram os mesmos nomes das trilhas em terra. Se o marco pertencer a outro porto, a ação prepara a travessia até lá. Ao desembarcar, siga a indicação no mapa. A fama por visitar um marco aparece ao voltar ao mar. Os locais registrados na versão antiga continuam válidos.

Quando surgir uma criatura, escolha *Enfrentar* para continuar manobrando em tempo real. Aponte o navio para fora das zonas vermelhas e segure **J** para disparar com mira automática. Três acertos carregam uma salva com **L**. Use **K** para acelerar e atravessar o impacto no instante em que os anéis se encontram. No celular, use os botões de combate e use as setas de direção. *Recuar* encerra o encontro sem recompensa. A opção *Por turnos* continua disponível antes do combate.

O casco desse encontro solo é próprio do combate e a luta não altera o navio da viagem compartilhada.

A [geografia dos destinos](GEOGRAFIA.md) documenta referências e adaptações. Os 52 destinos utilizam famílias de terreno, construções e inimigos, com percursos locais. Os interiores são instâncias individuais. A posição compartilhada permanece do lado de fora durante a visita.

## Tripulação e incursão

O [painel de tripulações](governo.html#tripulacoes) administra a equipe online por convite. O cadastro social do bando continua separado. Uma tripulação comporta 30 jogadores e uma sala de incursão comporta 20. A lotação de uma travessia compartilhada permanece em 12.

Na ilha online, reúna o grupo, convide os capitães próximos e desperte a Sentinela. Todos precisam estar na ilha. Chegue ao arco das ruínas para lutar. Aparar abre uma janela de quatro segundos para os companheiros. A base concede dano adicional enquanto a equipe mantiver o controle do porto. Uma aliança recíproca também ajuda se um aliado estiver combatendo.

## Validação local e implantação

Em um ambiente com Node.js, execute `npm ci` para instalar as dependências de desenvolvimento.

- `npm test` verifica rotas, circulação a pé, pontos de interação, corpos, guardiões, câmaras, recompensas, receitas e retomada de salvamentos.
- `npm run previa:ilha` atualiza a demonstração local a partir de `ilha.html` e dos arquivos de jogo. O empacotador mantém a ficha apenas em memória e exclui a configuração do banco, o serviço de contas e a música.
- `npm run test:rede` cria um banco temporário em memória, aplica as migrações e simula 21 contas. A transmissão em tempo real é simulada.
- `npm run test:jogo` usa Playwright em uma origem local interceptada, sem tocar nas fichas reais. A variável `CHROME_BIN` indica o executável do Chrome. Para salvar as capturas, defina `PREVIAS` com uma pasta existente.

- `npm run test:mare` verifica se a personalização sobrevive à recarga do lobby e se o convés abre com a ficha salva. Também confere a inspeção no armazém, o inventário e a aparência que outros jogadores recebem. O [provador 3D](Estudio-Mare/Anime/Provador.html) funciona sem cadastro.

Para atualizar um servidor que já recebeu as migrações de 27 de dezembro, aplique [tripulações](supabase/migrations/20261228000000_tripulacoes.sql), [incursão de 20](supabase/migrations/20261228010000_incursao_vinte.sql), [barba no multiplayer](supabase/migrations/20261228020000_barba_mare.sql) e [equipamentos visíveis](supabase/migrations/20261229010000_visual_equipado.sql), nessa ordem. As migrações anteriores são necessárias em um banco novo. Publique os arquivos do jogo junto com o service worker da versão 61. As validações locais não medem latência ou capacidade simultânea de um servidor público.
