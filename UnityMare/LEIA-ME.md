# Maré em Unity

No [site oficial](https://isaquearruda-cyber.github.io/onepieceancientcursed/), entre na conta e use **Aventura**. O lobby, a exploração das ilhas e os interiores usam Unity 6000.3.31f1 com Universal Render Pipeline 17.3.0. O endereço antigo da prévia encaminha para a campanha.

O cliente do RPG continua responsável por ficha, controles, colisões, combate, salvamento e rede. O arquivo `campanha-unity.js` transmite câmera, posições e poses ao componente `Campanha.cs` pelo plugin WebGL. O conversor `malha-unity.js` monta o corpo e os itens da ficha. Three.js ainda fornece os esqueletos e a geometria e renderiza outras telas, como o editor. Em caso de falha do Unity, o jogador pode escolher a exploração em modo de compatibilidade.

## Testar a cena no editor

Abra a pasta `UnityMare` no Hub, carregue `Assets/Scenes/Mare.unity` e pressione Play. A cena de desenvolvimento tem dados próprios, um seletor livre de ilhas e controles para avaliar materiais e animações. Os comandos seguintes se aplicam a esse ambiente local.

No Linux, o atalho `./Abrir-Unity.sh` inicia o servidor e abre o jogo. Para iniciar só o servidor, execute `npm run unity:web` na raiz do RPG e abra [a prévia local](http://127.0.0.1:8790/). Mantenha o processo aberto durante a partida. O servidor atende somente no próprio computador. Para usar outra porta, defina `PORTA_UNITY` no servidor e nos testes.

## Jogar na cena de desenvolvimento

| Ação | Comando |
| --- | --- |
| Caminhar e correr | WASD ou setas e Shift esquerdo |
| Girar e aproximar a câmera | Arrastar e rolar o mouse |
| Alternar entre exploração e retrato | V ou ícone da câmera |
| Ocultar ou mostrar a interface em retrato no navegador | H |
| Falar com um morador | E |
| Saltar e esquivar | Espaço e K |
| Golpes em sequência e golpe forte | J e R |
| Manter a guarda | Q |
| Fixar ou soltar a mira | F |
| Colocar ou tirar o manto em trajes compatíveis | G |
| Escolher ilha, personagem, horário e qualidade gráfica | M |

Em um duelo com a mira fixada, as teclas de avanço e recuo passam a seguir a direção entre o capitão e o adversário. As laterais permitem circular em volta dele. O setor vermelho indica a área de ataque. Use a esquiva para sair dela, ou mantenha a guarda para reduzir o dano.

## Ver os personagens de perto

Abra [Kael](http://127.0.0.1:8790/?retrato=1&manto=0), [Rio](http://127.0.0.1:8790/?retrato=1&visual=rio&manto=0), [Atlas](http://127.0.0.1:8790/?retrato=1&visual=atlas&manto=0) ou [o espadachim](http://127.0.0.1:8790/?retrato=1&visual=espadachim&manto=0). Arraste para girar. A roda do mouse controla a distância. No retrato, o toque gira a câmera dos dois lados da tela. Para voltar, use o botão na tela, pressione V, ande com o teclado ou ataque.

Na qualidade Alta, a câmera desfoca o fundo em dispositivos compatíveis. O cabelo continua animado no modo Leve. Na [comparação](http://127.0.0.1:8790/previas/Comparar.html), os retratos de Kael usam a câmera e os materiais atuais com as duas versões do modelo. As cenas das ilhas comparam as duas compilações.

Para observar os tecidos, abra [Foosha à noite sem o manto](http://127.0.0.1:8790/?hora=noite&manto=0). Ande até as lanternas e vire de repente. As pontas do lenço, as mangas e a faixa acompanham o movimento. Os vagalumes voam sobre a grama. No menu de horário, o céu muda aos poucos. Também há atalhos para [o pôr do sol](http://127.0.0.1:8790/?hora=poente) e [a manhã](http://127.0.0.1:8790/?hora=manha).

Em alta qualidade, a câmera usa o pós-processamento da URP, com brilho, correção de cor, suavização de bordas e sombras de contato. A opção Leve mantém a animação dos tecidos e dos vagalumes e dispensa a camada de folhas caindo e os efeitos de câmera adicionais.

No navegador, o minimapa mantém o norte para cima. O losango dourado indica o marco ainda desconhecido mais próximo. O rótulo ao lado mostra a distância. Ao descobrir os três marcos, siga a indicação do guardião. Abra o minimapa para pausar e consultar a carta.

No toque, arraste à esquerda para andar e à direita para olhar em volta. Para testar uma combinação direta, abra [Drum com katana](http://127.0.0.1:8790/?ilha=paraiso-drum&arma=katana). Os identificadores aceitos estão em `Assets/Resources/Mare/Portos.json` e `Linhagens.json`.

## Gerar a versão web

Após compilar, execute `npm run unity:pages`. Publique os arquivos do site, `unity/Build`, `unity/portos.js`, `unity/index.html` e `UnityMare/Assets/StreamingAssets` na mesma revisão. Atualize também a versão dos URLs dos arquivos Unity no cliente se alterar o binário. Rode `npm run test:unity` para testar o caminho do site com uma ficha efêmera, depois `PAGES=publicado npm run test:unity` para verificar o GitHub Pages. O teste bloqueia chamadas ao banco.

O editor precisa do módulo Web Build Support. Com o projeto aberto, use o menu **Maré → Compilar para navegador**. Também é possível compilar no Linux com o editor fechado. Execute os comandos na raiz do RPG.

```bash
env EMCC_CORES=4 BINARYEN_CORES=4 .ferramentas-unity/6000.3.31f1/Editor/Unity \
  -batchmode -nographics -projectPath "$PWD/UnityMare" -buildTarget WebGL \
  -quit -executeMethod Construir.Web -job-worker-count 4 -logFile /tmp/mare-web.log
node tools/unity-web.cjs --montar
npm run unity:verificar -- --web
npm run unity:web
```

A etapa `--montar` instala a página de `Web/Inicio.html`, o painel em `Web/Bussola.js` e `Web/Bussola.css` e a [comparação de capturas do jogo](http://127.0.0.1:8790/previas/Comparar.html). A cena do editor mantém os controles Unity nativos. O plug-in `Assets/Plugins/WebGL/Mare.jslib` envia os dados do jogo para o navegador e `Interface.cs` recebe os comandos. Se for hospedar a prévia, use apenas o conteúdo de `Builds/Web` e sirva o WebAssembly com o tipo `application/wasm`. Os arquivos `.mare` já têm compressão interna e o cliente os descompacta.

Para manter a compilação em uso intacta durante os testes, defina `MARE_PREVIA=1` ao executar o editor, o servidor e o verificador. A saída vai para `Builds/Teste/Web`. Use `PORTA_UNITY=8791` no servidor e nos testes de navegador se a porta principal estiver em uso.

## Atualizar e verificar o conteúdo

- `npm run unity:converter` extrai a geometria, os esqueletos e os clipes do projeto existente. O conversor compartilha a preparação dos modelos com a campanha. A versão compilada renderiza e processa o jogo em Unity.
- `npm run unity:converter -- --ilhas` e `npm run unity:converter -- --atores` atualizam um grupo por vez. Recompile depois de alterar o conteúdo.
- `npm run unity:verificar` valida os catálogos, vértices, triângulos, pesos dos ossos e clipes. Com `-- --web` também compara o conteúdo com a compilação.
- `CABELO=1 PREVIAS=/tmp/teste-retratos node tools/testar-unity.cjs` testa a rotação, a mudança de cabelo entre dois quadros do mesmo ângulo, os quatro modelos, a interface e o retorno ao jogo. Para reproduzir o retrato antigo na mesma câmera, use `KAEL_ANTERIOR=UnityMare/Builds/AntesDosRetratos/StreamingAssets/Elenco/kael.mare FICHA='&retrato=1&manto=0' SOMENTE_FOTO=1 PREVIAS=/tmp/kael-antigo node tools/testar-unity.cjs` com a cópia anterior disponível.
- `BRISA=1 PREVIAS=/tmp/teste-brisa node tools/testar-unity.cjs` registra duas poses com a câmera parada, o entardecer, a noite, o salto e a manhã. O teste também verifica a troca de horário, o deslocamento e o ataque.
- Com as dependências de desenvolvimento instaladas e o servidor local em execução, rode `npm run test:unity:local` em outro terminal. Para capturar outra ilha, use `PREVIAS=/tmp/mare npm run test:unity:local -- paraiso-drum`. O teste usa Chrome ou o Chromium do Playwright. Use `TROCAR=1 npm run test:unity:local` para verificar as alterações de qualidade, horário, ilha e personagem. Com `COMBO=1` o teste também verifica a sequência de quatro golpes e o golpe forte. Use `BATALHA=1 npm run test:unity:local` para correr até o inimigo no caminho de Foosha, fixar a mira e conferir um acerto contra um alvo. Com `CELULAR=1`, o Chrome emula toque em modo paisagem. A variável `PREVIAS` seleciona a pasta para capturas locais, e `VIDEO` a pasta de uma gravação do Playwright. O teste `node tools/testar-comparacao-unity.cjs` valida as capturas de dia e de noite e a divisória da galeria.

O arquivo `Assets/Resources/Mare/Oficina.png` contém quatro texturas originais geradas para este projeto com ImageGen. Os quadrantes superiores são pedra e madeira. Os inferiores são telhas e reboco. O arquivo `Folhas.bytes` é gerado pelo conversor a partir do material de vegetação do próprio RPG. O script `tools/costa-unity.cjs` completa os edifícios e as camadas de vegetação na exportação.

O atlas `Assets/Resources/Mare/Bosque.png` reúne copas, grama, rocha e casca de árvore. O material usa repetição espelhada e projeções em três direções nas copas. O [registro da geração](ARTE.md) inclui o pedido original.

Os cortes em `malha-unity.js` são exportados junto à cabeça. No material 31 as coordenadas registram a posição transversal, o peso da raiz até a ponta e o grupo de movimento com a fase de cada mecha. A base usa grupo negativo e peso zero. O gerador conserva os recortes dos chapéus e a testa livre da linhagem de três olhos. `Ator.cs` calcula duas respostas amortecidas ao vento, à velocidade e ao giro. O material aplica o mesmo deslocamento na cor, na sombra e na profundidade da câmera. Para manter o custo controlado, a simulação das molas para além de 23 unidades.

Os shaders de superfícies, céu, mar, partículas e rastro dos golpes ficam em `Assets/Resources/Shaders`. As malhas em `Assets/StreamingAssets` são carregadas por destino. O projeto não precisa dos instaladores, da licença nem da pasta Library de outro computador.
