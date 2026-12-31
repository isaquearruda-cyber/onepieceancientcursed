# Maré · versão anime

Abra **Tripulacao.blend** para ver Atlas à esquerda, Kael ao centro e Rio à direita. Em **Jogo.blend** está a versão de menor peso. As duas cenas foram salvas no Blender 5.3.

- Use a barra de espaço na vista 3D para assistir à respiração e F12 para renderizar o elenco.
- A vista sólida usa MatCap Toon Light, contorno e relevo. O motor Workbench guarda a iluminação da renderização. O quadro 1 está em Elenco-1.png e o quadro 49 da cena reduzida em Jogo-49.png.
- A cópia cinza do Kael foi preservada na coleção desativada de referência. O Kael colorido é o modelo central ativo.
- Os GLBs individuais estão centrados na origem com os pés no piso. Cada arquivo tem 12 partes, um esqueleto de 22 ossos e um clipe de respiração. O cabelo e as feições são peças separadas do corpo. O cavanhaque do Atlas está na peça de expressão.

| Arquivo de jogo | Triângulos | Tamanho |
| --- | ---: | ---: |
| atlas-anime.glb | 38.074 | 1.243.940 bytes |
| kael-anime.glb | 37.399 | 1.250.080 bytes |
| rio-anime.glb | 38.325 | 1.253.140 bytes |

## Provador e jogo

O [mostruário 3D portátil](../../previas/luz/Mostruario.html) reúne personagens, moradores e animais. Arraste para girar, use as setas para trocar de modelo e teste os movimentos sob as duas iluminações. A [comparação](../../previas/luz/Comparar.html) usa capturas fixas de 11 modelos e funciona mesmo sem WebGL.

Abra [Provador.html](Provador.html) para experimentar as 27 linhagens sem entrar na conta. Para usar em outra máquina, leve apenas o [HTML portátil](../../previas/mare/Provador.html). As duas prévias precisam de um navegador com WebGL. Para gravar a aparência de uma ficha, use **Personagem → Personalizar 3D → Salvar visual** no lobby.

Rio, Kael e Atlas são as três bases do editor. Os seis físicos usam essas malhas com ajustes regionais e articulações reposicionadas. Os traços de linhagem e o equipamento são montados sobre o esqueleto em tempo de jogo. A respiração, a locomoção e o combate são controlados pelas cenas. A tribo dos braços longos recebe dois ossos adicionais. O pacote de jogo é derivado dos GLBs e mantém os originais do Blender intactos.

## Manutenção

- Depois de exportar novos GLBs, execute `npm run preparar:mare` na raiz do projeto para atualizar `assets/characters/mare/elenco.js`. O conversor verifica a hierarquia e a ordem dos ossos.
- Execute `npm run distancia:mare` depois de atualizar o elenco. O Meshoptimizer gera `assets/characters/mare/distancia.js` com índices simplificados para personagens distantes da câmera na ilha. Os dois níveis compartilham atributos e esqueleto. O navegador não precisa carregar o Meshoptimizer.
- Depois de atualizar o elenco ou alterar a geometria da fauna, execute `npm run iluminar:mare` para gerar `assets/characters/mare/oclusao.js`. A oclusão é calculada em repouso e depende da ordem dos vértices. Publique esse arquivo junto com o elenco e a fauna correspondentes.
- Execute `npm run provador:mare` para atualizar o provador e o mostruário portáteis depois de mudar a arte ou o editor. Esse comando preserva as capturas históricas da comparação.
- Use `npm test`, `npm run test:rede`, `npm run test:mare` e `npm run test:jogo` para conferir os modelos, o banco descartável e as cenas com uma ficha de teste.
- Para que a barba apareça para outros jogadores, o servidor precisa da migração `supabase/migrations/20261228020000_barba_mare.sql`. A publicação do site deve incluir o pacote gerado, os scripts, o CSS, as páginas atualizadas e o service worker.
