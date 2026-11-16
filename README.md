# 🏰 Castle Kitchen: The Last Recipe 🔪🍲

Um jogo de ação, exploração em masmorra e culinária mágica em 3D em terceira pessoa, construído com tecnologias web puras (WebGL/Three.js) e assets 3D modelados no Blender.

---

## 📖 Descrição do Projeto

**Castle Kitchen: The Last Recipe** coloca o jogador no controle de **Kamisato Ayaka**, que explora os corredores sombrios e perigosos de um castelo gótico medieval em ruínas. Acompanhada pela sábia Bruxa Morgana junto ao Caldeirão Arcano, Ayaka deve coletar ingredientes raros, combater esqueletos amaldiçoados com sua afiada faca de cozinha, curar a contaminação mística e preparar infusões alquímicas lendárias para restaurar a ordem no reino.

---

## 🎯 Objetivo e Funcionalidades

### Objetivo
Sobreviver aos perigos das masmorras do castelo, recolher os ingredientes de cada receita indicada no Grimório Alquímico, retornar com segurança ao caldeirão e cozinhar os pratos mágicos necessários para avançar de fase e resgatar companheiros aprisionados.

### Funcionalidades Principais
- **Protagonista Kamisato Ayaka**:
  - Modelo 3D estilizado com proporção exata de 1,37m de altura no espaço do jogo.
  - Traje clássico *Flawless Radiance* com cabelos azul-claros/lilás, franja característica e detalhes em alta fidelidade.
  - Empunhadura da faca de cozinha de precisão integrada ao esqueleto (`HandR`).
- **Sistema de Combate e Sobrevivência**:
  - Ataque dinâmico corpo a corpo com a faca, capaz de desmembrar e derrotar esqueletos, cortar teias de aranha pegajosas e quebrar barris de suprimentos.
  - Barra de Vida (HP), Barra de Energia (Stamina para corrida e esquivas) e Barra de Contaminação (aumenta em áreas tóxicas com névoa púrpura e esporos).
  - Poções e medicamentos espalhados pelas salas para desintoxicação e cura.
- **Inimigos 3D**:
  - Esqueletos 3D detalhados com anatomia realista estilizada de RPG de fantasia, inteligência artificial de perseguição e detecção por linha de visão.
- **Caldeirão e Infusão Alquímica**:
  - Sistema de receitas com níveis progressivos, exigindo combinações de cenouras arcanas, cogumelos luminescentes, ervas medicinais, carne de caça e cristais de açúcar mágico.
  - Indicadores dinâmicos no HUD com feedback visual e sonoro de coleta e preparo.
- **Exploração e Navegação**:
  - Radar Minimapa com escaneamento e rastreamento em tempo real de objetivos, inimigos, caldeirão e saídas.
  - Sistema de névoa volumétrica e iluminação dinâmica com sombras em tempo real.
- **Sistema de Morte e Renascimento (Respawn)**:
  - Ao ser derrotado, a tela de Game Over apresenta o botão imediato **"✨ Renascer no Início da Fase"**, restaurando atributos e reposicionando o jogador no ponto de partida da fase atual sem perda de progresso nem necessidade de recarregar a página.

---

## 🛠️ Tecnologias Utilizadas

- **Renderizador 3D**: [Three.js](https://threejs.org/) (WebGL / GLTFLoader)
- **Modelagem e Texturização 3D**: [Blender](https://www.blender.org/) 5.2 LTS (modelos exportados em formato `.glb` e salvos em `.blend`)
- **Linguagens**:
  - JavaScript moderno (ES6+ modular)
  - HTML5 & CSS3 (design de interface de usuário gótica, glassmorphism e responsiva)
  - Python 3 (scripts de automação, pipelines de conversão de assets e servidor HTTP local)
- **Áudio**: Web Audio API para reprodução e mixagem de efeitos sonoros procedurais e ambientais.

---

## 📁 Estrutura de Pastas

```text
Castle_Kitchen/
├── assets/
│   ├── blend/                       # Arquivos-fonte originais do Blender (.blend)
│   │   ├── chibi_heroine.blend
│   │   ├── skeleton_enemy.blend
│   │   ├── witch_npc.blend
│   │   └── ...
│   └── models/                      # Modelos 3D otimizados para Web (.glb)
│       ├── ayaka_fantasy_dagger.glb # Faca de cozinha da protagonista
│       ├── chibi_heroine.glb        # Modelo 3D da Kamisato Ayaka (1,37m)
│       ├── skeleton_enemy.glb       # Esqueleto inimigo detalhado
│       ├── cooking_cauldron.glb     # Caldeirão alquímico
│       ├── witch_npc.glb            # Bruxa Morgana
│       ├── ing_*.glb                # Ingredientes coletáveis (cenoura, ervas, etc.)
│       └── prop_*.glb               # Objetos e obstáculos interativos
├── blender_scripts/                 # Scripts Python para geração e modificação de modelos no Blender
│   ├── generate_assets.py
│   ├── generate_heroine.py
│   └── generate_props.py
├── lib/                             # Bibliotecas externas de renderização
│   ├── three.min.js                 # Three.js core
│   └── GLTFLoader.js                # Carregador de malhas GLTF/GLB
├── src/                             # Código-fonte modular da aplicação
│   ├── engine/                      # Motores de renderização, som e geração de masmorras
│   │   ├── AssetRegistry.js
│   │   ├── CastleBuilder.js
│   │   └── SoundSystem.js
│   ├── entities/                    # Entidades e controladores de gameplay
│   │   ├── PlayerController.js
│   │   └── SkeletonEnemy.js
│   ├── systems/                     # Regras de negócios e progressão
│   │   └── RecipeLevels.js
│   ├── ui/                          # Folhas de estilo da interface do usuário
│   │   └── styles.css
│   └── main.js                      # Ponto de entrada modular do jogo
├── index.html                       # Página inicial para execução modular via servidor local
├── Castle_Kitchen_Jogo_Completo.html# Versão autocontida (standalone) para navegadores
├── DOCUMENTACAO_ASSETS_3D_LICENCAS.md # Registro completo de procedência e licenças de assets 3D
├── JOGAR_CASTLE_KITCHEN.bat         # Inicializador automático para Windows
├── pack_project.py                  # Script utilitário para empacotamento do projeto
├── run_game.py                      # Servidor HTTP local leve em Python
├── .gitignore                       # Filtro de versionamento Git
└── README.md                        # Esta documentação
```

---

## 📋 Requisitos para Instalação

- **Navegador Moderno** com suporte a WebGL 2.0 (Google Chrome, Mozilla Firefox, Microsoft Edge, Brave, etc.).
- **Python 3.8+** (opcional, recomendado para subir o servidor local de assets GLB).
- **Blender 4.0+ / 5.x** (opcional, necessário somente se desejar editar os modelos `.blend` diretamente).

---

## 🚀 Passo a Passo para Executar Localmente

### Opção 1: Inicializador Rápido no Windows
Dê dois cliques no arquivo executável em lote:
```bat
JOGAR_CASTLE_KITCHEN.bat
```
O script iniciará um servidor HTTP local automaticamente e abrirá seu navegador padrão no jogo.

### Opção 2: Via Terminal com Python
1. Clone ou baixe o repositório em sua máquina:
   ```bash
   git clone https://github.com/JoaoLRezendeS/castle-kitchen.git
   cd castle-kitchen
   ```
2. Inicie o servidor local:
   ```bash
   python run_game.py
   ```
   *(Ou alternativamente: `python -m http.server 8085`)*
3. Acesse em seu navegador:
   ```text
   http://localhost:8085/index.html
   ```

### Opção 3: Versão Autocontida (Sem necessidade de servidor)
Você pode abrir diretamente o arquivo `Castle_Kitchen_Jogo_Completo.html` com dois cliques em qualquer navegador compatível com WebGL.

---

## ⚙️ Variáveis de Ambiente e Configuração

O projeto roda inteiramente no lado do cliente (Client-Side WebGL) e não requer conexão com banco de dados externo ou chaves de API pagas.

Caso venha a integrar serviços de backend ou telemetria em implementações futuras, utilize um arquivo `.env` na raiz do projeto seguindo o modelo:

```env
# Exemplo de configuração (não comitar valores reais)
PORT=8085
HOST=localhost
GAME_ENV=development
API_ENDPOINT=
ANALYTICS_KEY=
```

> **Aviso de Segurança**: Arquivos `.env` e arquivos com extensões de credenciais (`*.pem`, `*.key`, `credentials/`) estão devidamente registrados no `.gitignore` e nunca devem ser versionados.

---

## 🎮 Controles do Jogo

| Tecla / Comando | Ação |
| :--- | :--- |
| **W, A, S, D** | Movimentação da personagem em 3ª pessoa |
| **Mouse (Mover)** | Rotação orbital da câmera |
| **SHIFT** | Correr (consome Energia) |
| **ESPAÇO** | Esquiva rápida e salto acrobático |
| **Botão Esquerdo do Mouse** | Atacar com a Faca (derrotar esqueletos, cortar teias e destruir barris) |
| **E** | Interagir / Coletar Ingrediente / Ingerir Medicamento / Cozinhar no Caldeirão |
| **TAB** | Abrir / Destacar Grimório com objetivos da receita |
| **ESC** | Menu de Pausa (Retomar, Reiniciar Fase, Sair) |

---

## 📄 Licenças e Créditos

Consulte o arquivo [DOCUMENTACAO_ASSETS_3D_LICENCAS.md](DOCUMENTACAO_ASSETS_3D_LICENCAS.md) para detalhes completos sobre as referências e direitos dos assets e modelos 3D utilizados.
