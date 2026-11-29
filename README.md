# Castle Kitchen: The Last Recipe

Jogo 3D em terceira pessoa de ação, exploração e culinária em navegador, desenvolvido com Three.js (WebGL) e modelos 3D em formato `.glb` produzidos no Blender 5.2.

---

## Descrição

Em **Castle Kitchen: The Last Recipe**, a protagonista precisa explorar as salas de um castelo, enfrentar esqueletos e múmias rastejantes, cortar teias de aranha, evitar fungos tóxicos e coletar a quantidade exata de ingredientes de cada receita para prepará-la no caldeirão da bruxa Morgana e avançar de fase.

---

## Funcionalidades

- **Introdução interativa por cliques**: popup em 4 etapas exibido antes do combate para apresentar a história, os perigos, a leitura dos ingredientes e o uso do caldeirão.
- **Protagonista 3D (`chibi_heroine.glb`)**: modelo anime chibi (`Girl_Anime`) normalizado para 1,38 m com adaga (`ayaka_fantasy_dagger.glb`) na mão direita, movimentação em terceira pessoa, corrida, esquiva e combo de ataque.
- **Inimigos e obstáculos**:
  - Esqueletos (`skeleton_enemy.glb`) com patrulha, guarda e perseguição.
  - Múmias rastejantes (`MummyEnemy.js`) no mesmo estilo low-poly dos esqueletos.
  - Teias de aranha que bloqueiam ou reduzem a velocidade até serem cortadas.
  - Fungos tóxicos que elevam a barra de veneno e frascos de antídoto para cura.
- **Gestão de receita no menu lateral**: miniaturas 3D renderizadas em tempo real (`ItemIconRenderer.js`) mostrando se cada item está em falta, na medida exata ou em excesso.
- **Minigame do Caldeirão**: ao retornar ao caldeirão no fim da fase, o jogador adiciona os ingredientes da bolsa na panela, corrige eventuais excessos e mistura na faixa dourada da barra de calor para concluir o prato.
- **Navegação e usabilidade**: interface em tons marrons inspirada em Terraria, minimapa com legenda de cores, barra fixa de comandos, botão de ajuda acessível durante o jogo e opção de renascer no início da fase em caso de derrota.

---

## Tecnologias Utilizadas

- **Three.js** (`WebGL` e `GLTFLoader`)
- **Blender 5.2 LTS** (modelagem e exportação `.blend` / `.glb`)
- **HTML5, CSS3 e JavaScript (ES6+)**
- **Web Audio API** (`SoundSystem.js`)
- **Python 3** (servidor HTTP local e scripts do Blender)

---

## Estrutura do Projeto

```text
castle-kitchen/
├── assets/
│   ├── blend/                        # Arquivos-fonte do Blender (.blend)
│   ├── fonts/                        # Fontes Ground Castle e Matcha Style
│   └── models/                       # Modelos 3D otimizados para Web (.glb)
├── blender_scripts/                  # Scripts Python para geração de modelos no Blender
│   ├── generate_assets.py
│   ├── generate_heroine.py
│   └── generate_props.py
├── lib/                              # Bibliotecas Three.js e GLTFLoader
├── src/
│   ├── engine/
│   │   ├── AssetRegistry.js          # Carregamento de texturas e clonagem de modelos
│   │   ├── CastleBuilder.js          # Construção das 4 fases a partir do grid
│   │   ├── ItemIconRenderer.js       # Geração de miniaturas 3D dos itens
│   │   └── SoundSystem.js            # Efeitos sonoros e música via Web Audio API
│   ├── entities/
│   │   ├── MummyEnemy.js             # Inimigo múmia rastejante
│   │   ├── PlayerController.js       # Controle, combate e animações da protagonista
│   │   └── SkeletonEnemy.js          # Inimigo esqueleto
│   ├── systems/
│   │   └── RecipeLevels.js           # Catálogo de ingredientes e mapas das 4 fases
│   ├── ui/
│   │   └── styles.css                # Estilização dos menus, caldeirão e HUD
│   └── main.js                       # Loop principal, interface e minigame do caldeirão
├── index.html                        # Página principal do jogo
├── JOGAR_CASTLE_KITCHEN.bat          # Atalho de inicialização no Windows
├── run_game.py                       # Servidor HTTP local em Python (porta 8085)
├── pack_project.py                   # Utilitário de empacotamento
├── DOCUMENTACAO_ASSETS_3D_LICENCAS.md
└── README.md
```

---

## Requisitos

- Navegador moderno com suporte a WebGL 2.0 (Chrome, Edge, Firefox ou Brave).
- Python 3.8 ou superior para executar o servidor local.
- Blender 5.2 (opcional, apenas para editar os modelos `.blend`).

---

## Como Executar

### Opção 1: Pelo arquivo `.bat` (Windows)
Execute o arquivo `JOGAR_CASTLE_KITCHEN.bat`.

### Opção 2: Pelo terminal
1. Clone o repositório:
   ```bash
   git clone https://github.com/JoaoLRezendeS/castle-kitchen.git
   cd castle-kitchen
   ```
2. Inicie o servidor local:
   ```bash
   python run_game.py
   ```
3. Abra no navegador:
   ```text
   http://localhost:8085/index.html
   ```

---

## Controles

| Comando | Ação |
| :--- | :--- |
| **W, A, S, D** ou **Setas** | Movimentar a personagem |
| **Mouse** | Girar câmera |
| **SHIFT** | Correr |
| **ESPAÇO** | Esquiva rápida / Mexer panela no caldeirão |
| **Botão Esquerdo do Mouse** | Atacar inimigos, cortar teias e quebrar barris |
| **E** | Coletar item, usar antídoto, conversar ou abrir o caldeirão |
| **TAB** | Destacar painel lateral da receita |
| **ESC** | Pausar ou fechar janelas |

---

## Equipe

- Jaqueline Conceição de Jesus
- João Lucas Rezende Souza
- Pedro Igor Campos Costa

Curso de Bacharelado em Ciência da Computação (UNIJORGE).

---

## Licenças

As referências e licenças dos modelos 3D externos estão registradas em [DOCUMENTACAO_ASSETS_3D_LICENCAS.md](DOCUMENTACAO_ASSETS_3D_LICENCAS.md).
