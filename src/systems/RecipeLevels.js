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
// 'B' = Destructible Barrel (can be smashed with Knife!)
// 'C' = Candelabra Light Source
// '1','2','3','4','5' = Recipe Ingredients for the current stage

window.INGREDIENT_CATALOG = {
    mushroom: {
        id: 'mushroom',
        name: 'Cogumelo Real',
        icon: '🍄',
        model: 'assets/models/ing_mushroom.glb',
        color: 0xe63946
    },
    carrot: {
        id: 'carrot',
        name: 'Cenoura Crocante',
        icon: '🥕',
        model: 'assets/models/ing_carrot.glb',
        color: 0xf77f00
    },
    onion: {
        id: 'onion',
        name: 'Cebola Dourada',
        icon: '🧅',
        model: 'assets/models/ing_onion.glb',
        color: 0xe9c46a
    },
    meat: {
        id: 'meat',
        name: 'Carne de Monstro',
        icon: '🍖',
        model: 'assets/models/ing_meat.glb',
        color: 0xd62828
    },
    herb: {
        id: 'herb',
        name: 'Erva Medicinal Pura',
        icon: '🌿',
        model: 'assets/models/ing_herb.glb',
        color: 0x2a9d8f
    },
    crystal: {
        id: 'crystal',
        name: 'Cristal de Açúcar Arcano',
        icon: '💎',
        model: 'assets/models/ing_crystal.glb',
        color: 0xe056fd
    }
};

window.GAME_LEVELS = [
    // ========================================================================
    // FASE 1 — A COZINHA ABANDONADA (MVP + 5 Salas Conectadas + Segredos)
    // ========================================================================
    {
        levelNumber: 1,
        title: "FASE 1 — A COZINHA ABANDONADA",
        subtitle: "Explore as 5 câmaras da antiga cozinha real e prepare a Sopa Real Restauradora.",
        recipeName: "SOPA REAL DE COGUMELOS",
        ambientColor: 0x261f33,
        fogColor: 0x120d1a,
        npcDialogue: "Ora, ora... a jovem de cabelos prateados enfim despertou! Eu sou Morgana, a Bruxa guardiã deste caldeirão ancestral. Os esqueletos do castelo roubaram meus ingredientes sagrados... Encontre os cogumelos e raízes nas câmaras da cozinha para prepararmos a Sopa Real e quebrar o primeiro selo!",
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
            "#...W.......W...#",
            "#.B.#...E...#.G.#",
            "###W#####.#####w#",
            "#..C....#.#....C#",
            "#.B...w.....w...#",
            "#2..F.#.....#.F.#",
            "#######..S..#####",
            "#C....#.....#..C#",
            "#..P..w..C..W...#",
            "#.....#.....#.B.#",
            "###.#####W#####.#",
            "#M..#...F...#..4#",
            "#...W.......w.G.#",
            "#1.C#..B.C..#..M#",
            "#################"
        ]
    },

    // ========================================================================
    // FASE 2 — AS MASMORRAS ÚMIDAS
    // ========================================================================
    {
        levelNumber: 2,
        title: "FASE 2 — AS MASMORRAS PROFUNDA",
        subtitle: "Corredores estreitos, patrulhas de esqueletos e fungos venenosos nas galerias.",
        recipeName: "ENSOPADO DE CARNE DAS PROFUNDEZAS",
        ambientColor: 0x1d282e,
        fogColor: 0x0b1317,
        npcDialogue: "Sinto o fedor de esporos venenosos subindo destas catacumbas úmidas... Tenha cuidado, menina! Use sua lâmina afiada para cortar essas teias grossas e traga-me carnes e ervas frescas antes que a contaminação fúngica tome conta de você!",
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
            "#F.B#.......#B.F#",
            "###W###.#.###W###",
            "#C....#.#.#....C#",
            "#..P..w...w..P..#",
            "#.F...#...#...F.#",
            "#####.#.S.#.#####",
            "#2..#.......#..4#",
            "#.E.W...C...W.E.#",
            "#M..#..B.B..#..M#",
            "###w###.#.###w###",
            "#C....#.#.#....C#",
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
        subtitle: "Labirintos de estantes empoeiradas, salas ocultas e cristais arcanos.",
        recipeName: "BOLO ENCANTADO DA MEIA-NOITE",
        ambientColor: 0x2b192e,
        fogColor: 0x140917,
        npcDialogue: "Você é mais destemida do que parece, Ayaka! Para a próxima infusão do grimório, precisamos de Cristais de Açúcar Arcano. Vasculhe as alas secretas da biblioteca enquanto mantenho o caldeirão fervendo em chamas arcanas!",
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
            "#C...w.....w...C#",
            "#.P..#.###.#..P.#",
            "#....#..S..#....#",
            "#.F..#.....#..F.#",
            "######W###W######",
            "#M...#..C..#...M#",
            "#.E..w..P..w..E.#",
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
        subtitle: "O andar superior! Enfrente a guarda real de esqueletos e cozinhe A Última Receita.",
        recipeName: "BANQUETE REAL DA LIBERTAÇÃO",
        ambientColor: 0x331620,
        fogColor: 0x17070c,
        npcDialogue: "Chegamos ao topo da Torre Proibida! Esta é A Última Receita da Alquimia Obscura! Entregue todos os ingredientes lendários no meu caldeirão para quebrar a maldição dos mortos-vivos e abrir o caminho da sua liberdade!",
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
            "#2.G.#.....#.G.2#",
            "#F...W..C..W...F#",
            "######.###.######",
            "#3.P.w.....w.P.3#",
            "#C...#..S..#...C#",
            "#M.F.#.....#.F.M#",
            "######W###W######",
            "#4.E.#..C..#.E.5#",
            "#....W..P..W....#",
            "###w##.....##w###",
            "#..B.#.F.F.#.B..#",
            "#3.G.W..M..W.G.2#",
            "#################"
        ]
    }
];
