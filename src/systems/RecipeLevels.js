// ============================================================================
// CASTLE KITCHEN: THE LAST RECIPE — RECIPES & 4-LEVEL CAMPAIGN CONFIGURATION
// ============================================================================
// Tile Legend:
// '#' = Stone Wall
// '.' = Stone Floor
// 'S' = Player Spawn & Cooking Cauldron + Captive Friend NPC
// 'W' = Blocking Spider Web (blocks movement until cut with Knife)
// 'w' = Slowing Spider Web (slows movement by 55% until cut)
// 'F' = Toxic Fungus Cluster (contagious spores, increases Contamination)
// 'M' = Ancient Medicine Flask (cures contamination & restores HP)
// 'E' = Skeleton Enemy (Idle / Ambush)
// 'P' = Skeleton Enemy (Patrol)
// 'G' = Skeleton Enemy (Guardian protecting rare ingredient)
// 'U' = Crawling Mummy Enemy (Low-poly crawler in Skeleton style)
// 'B' = Destructible Barrel (can be smashed with Knife!)
// 'C' = Candelabra Light Source
// '1','2','3','4','5' = Recipe Ingredients for the current stage

window.INGREDIENT_CATALOG = {
    mushroom: {
        id: 'mushroom',
        name: 'Cogumelo Real',
        modelKey: 'ing_mushroom',
        model: 'assets/models/ing_mushroom.glb',
        color: 0xd94e41
    },
    carrot: {
        id: 'carrot',
        name: 'Cenoura Crocante',
        modelKey: 'ing_carrot',
        model: 'assets/models/ing_carrot.glb',
        color: 0xe67e22
    },
    onion: {
        id: 'onion',
        name: 'Cebola Dourada',
        modelKey: 'ing_onion',
        model: 'assets/models/ing_onion.glb',
        color: 0xe9c46a
    },
    meat: {
        id: 'meat',
        name: 'Carne de Monstro',
        modelKey: 'ing_meat',
        model: 'assets/models/ing_meat.glb',
        color: 0xc0392b
    },
    herb: {
        id: 'herb',
        name: 'Erva Medicinal Pura',
        modelKey: 'ing_herb',
        model: 'assets/models/ing_herb.glb',
        color: 0x4f9d69
    },
    crystal: {
        id: 'crystal',
        name: 'Cristal de Açúcar Arcano',
        modelKey: 'ing_crystal',
        model: 'assets/models/ing_crystal.glb',
        color: 0xd48b45
    }
};

window.GAME_LEVELS = [
    // ========================================================================
    // FASE 1 — A COZINHA ABANDONADA (MVP + 5 Salas Conectadas + Segredos)
    // ========================================================================
    {
        levelNumber: 1,
        title: "FASE 1 — A COZINHA ABANDONADA",
        subtitle: "Explore a cozinha, vença os monstros e junte os ingredientes da sopa.",
        recipeName: "SOPA REAL DE COGUMELOS",
        ambientColor: 0x463022,
        fogColor: 0x1c110a,
        npcDialogue: "Oi, pequena! Eu sou Morgana. Os esqueletos e as múmias pegaram os ingredientes da nossa sopa! Vá pelas salas, pegue a quantidade certa da lista na direita e traga tudo para o meu caldeirão.",
        requirements: {
            mushroom: 2,
            carrot: 1,
            onion: 1,
            meat: 1,
            herb: 1
        },
        slotMapping: {
            '1': 'mushroom',
            '2': 'carrot',
            '3': 'onion',
            '4': 'meat',
            '5': 'herb'
        },
        // 17x17 Grid (Tile size = 3.2m) -> 5 distinct rooms + corridors + secret alcove
        grid: [
            "#################",
            "#1.F#..C.3..#M.5#",
            "#...W..U....W...#",
            "#.B.#...E...#.G.#",
            "###W#####.#####w#",
            "#..C....#.#....C#",
            "#.B...w.....w.2.#",
            "#2..F.#.....#.F.#",
            "#######..S..#####",
            "#C....#.....#..C#",
            "#..P..w..C..W.U.#",
            "#1....#.....#.B.#",
            "###.#####W#####.#",
            "#M..#...F...#..4#",
            "#...W..U....w.G.#",
            "#1.C#..B.C..#3.M#",
            "#################"
        ]
    },

    // ========================================================================
    // FASE 2 — AS MASMORRAS ÚMIDAS
    // ========================================================================
    {
        levelNumber: 2,
        title: "FASE 2 — AS MASMORRAS PROFUNDA",
        subtitle: "Corte as teias, passe pelas múmias e desvie dos fungos venenosos.",
        recipeName: "ENSOPADO DE CARNE DAS PROFUNDEZAS",
        ambientColor: 0x3d2a1e,
        fogColor: 0x170e08,
        npcDialogue: "Cuidado com o veneno verde e roxo dos fungos! Clique para cortar as teias grossas e traga carnes e ervas frescas para o nosso ensopado.",
        requirements: {
            meat: 2,
            herb: 2,
            onion: 1,
            mushroom: 1
        },
        slotMapping: {
            '1': 'meat',
            '2': 'herb',
            '3': 'onion',
            '4': 'mushroom',
            '5': 'meat'
        },
        grid: [
            "#################",
            "#1.G#..F.M..#G.5#",
            "#...W...P...W...#",
            "#F.B#..U....#B.F#",
            "###W###.#.###W###",
            "#C....#.#.#....C#",
            "#..P..w...w..P..#",
            "#.F...#...#...F.#",
            "#####.#.S.#.#####",
            "#2..#.......#..4#",
            "#.E.W...C...W.U.#",
            "#M..#..B.B..#..M#",
            "###w###.#.###w###",
            "#C..3.#.#.#.4..C#",
            "#..P..W...W..G..#",
            "#2.F..#.3.#..F.1#",
            "#################"
        ]
    },

    // ========================================================================
    // FASE 3 — A BIBLIOTECA PROIBIDA
    // ========================================================================
    {
        levelNumber: 3,
        title: "FASE 3 — A BIBLIOTECA PROIBIDA",
        subtitle: "Procure os cristais brilhantes nas salas secretas da biblioteca.",
        recipeName: "BOLO ENCANTADO DA MEIA-NOITE",
        ambientColor: 0x422b1d,
        fogColor: 0x190f09,
        npcDialogue: "Agora vamos assar um bolo mágico! Procure os Cristais Doces escondidos nas salas da biblioteca e volte ao caldeirão.",
        requirements: {
            crystal: 2,
            herb: 1,
            carrot: 2,
            mushroom: 1
        },
        slotMapping: {
            '1': 'crystal',
            '2': 'herb',
            '3': 'carrot',
            '4': 'mushroom',
            '5': 'crystal'
        },
        grid: [
            "#################",
            "#1.G.W..C..W.G.5#",
            "####.#.###.#.####",
            "#3.F.#..M..#.F.3#",
            "#.B..W..P..W..B.#",
            "######.###.######",
            "#C...w..U..w...C#",
            "#.P..#.###.#..P.#",
            "#....#..S..#....#",
            "#.F..#.....#..F.#",
            "######W###W######",
            "#M..2#..C..#4..M#",
            "#.E..w..U..w..E.#",
            "####.#.###.#.####",
            "#2.G.#.F.F.#.G.4#",
            "#C...W.....W...C#",
            "#################"
        ]
    },

    // ========================================================================
    // FASE 4 — A TORRE DO CASTELO (A ÚLTIMA RECEITA)
    // ========================================================================
    {
        levelNumber: 4,
        title: "FASE 4 — A TORRE DO CASTELO",
        subtitle: "Última fase! Prepare o grande banquete para abrir a saída do castelo.",
        recipeName: "BANQUETE REAL DA LIBERTAÇÃO",
        ambientColor: 0x4a2c1c,
        fogColor: 0x1d0e07,
        npcDialogue: "Chegamos ao topo da torre! Junte os últimos ingredientes na medida certa da receita para fazer o Grande Banquete e sair do castelo!",
        requirements: {
            crystal: 2,
            meat: 2,
            mushroom: 2,
            herb: 1,
            onion: 1
        },
        slotMapping: {
            '1': 'crystal',
            '2': 'meat',
            '3': 'mushroom',
            '4': 'herb',
            '5': 'onion'
        },
        grid: [
            "#################",
            "#1.G.W.F.F.W.G.1#",
            "#..B.#..M..#.B..#",
            "###W##..P..##W###",
            "#2.G.#..U..#.G.2#",
            "#F...W..C..W...F#",
            "######.###.######",
            "#3.P.w.....w.P.3#",
            "#C...#..S..#...C#",
            "#M.F.#.....#.F.M#",
            "######W###W######",
            "#4.E.#..C..#.E.5#",
            "#....W..U..W.4..#",
            "###w##.....##w###",
            "#..B.#.F.F.#.B..#",
            "#3.G.W..M..W.G.2#",
            "#################"
        ]
    }
];
