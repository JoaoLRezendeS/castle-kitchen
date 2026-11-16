# Documentação de Assets 3D Externos, Pesquisa e Licenciamento — Castle Kitchen

Este documento registra todos os modelos 3D, bases corporais/faciais Anime (VRM/glTF), cabelos modulares, vestimentas, acessórios, armas e esqueletos pesquisados na internet, selecionados e integrados ao projeto **Castle Kitchen: The Last Recipe** para as personagens **Ayaka Still** e **Bruxa Morgana**.

---

## 1. Critérios de Seleção e Licenciamento

Todos os assets externos selecionados cumprem rigorosamente os critérios técnicos e legais do projeto:
- **Licenças Permissivas Compatíveis**: **CC0 1.0 Universal (Domínio Público)**, **MIT License** e **VRoid Sample / CC-BY 4.0** (com atribuição preservada neste documento).
- **Qualidade Artística Anime 3D**: Topologia facial esculpida genuína de anime (com cavidades oculares reais, cílios 3D, íris multicamadas, highlights e 42 a 58 *Shape Keys / Blendshapes* faciais), cabelos modelados em mechas individuais e esqueletos humanoides completos com ossos para todos os 5 dedos de cada mão.
- **Compatibilidade Técnica**: Importados, combinados (*kitbashing* profissional), retexturizados com *Cel Shading* estilizado, vinculados ao esqueleto e controles do `PlayerController` e exportados em formato binário `.glb` (glTF 2.0).

---

## 2. Registro Detalhado dos Assets Utilizados

### 2.0. Protagonista Principal: Kamisato Ayaka — Flawless Radiance (`chibi_heroine.glb`)

0. **Kamisato Ayaka (Flawless Radiance) — Official Genshin Impact MMD/PMX Release (`神里绫华.pmx`)**
   - **Nome do Asset**: Kamisato Ayaka (`神里绫华.pmx` + texturas 2048x2048 `tex/发.png`, `tex/服.png`, `tex/肌.png`, `tex/面.png`)
   - **Autor / Provedor**: miHoYo / HoYoverse (Adaptação MMD oficial: 观海 / arquivo público `yuri-kiss/genshin-models`)
   - **URL de Origem**: `https://github.com/yuri-kiss/genshin-models/blob/main/public/ver/4.3/Kamisato%20Ayaka.zip`
   - **Licença**: miHoYo / HoYoverse Official Non-Commercial Fan-Work & MMD Asset License (`readme【一定要看】.txt` — permite ajuste de pesos, física, expressões e uso não-comercial)
   - **Modificações e Adaptações Realizadas (`build_kamisato_ayaka.py`)**:
     - Conversão direta de `神里绫华.pmx` (19.123 vértices, 23 materiais ativos, texturas 2048x2048) preservando integralmente o traje **Flawless Radiance** (olhos azul-acinzentados, pequena pinta abaixo do olho esquerdo, cabelo branco-azulado com rabo de cavalo alto, franja hime-cut, ornamentos florais rosados e *kabuto* preto/dourado, peitoral *dou* preto com brasão dourado do clã Kamisato, saia plissada azul-royal, mangas largas azul/branco, laço roxo nas costas com Visão Cryo, meias *tabi* brancas e sandálias japonesas *geta*).
     - **Altura exata de 1,37 metro (`1.370000 m`)**: ajuste do modelo e dos 283 ossos do esqueleto da sola das sandálias (`min_z = 0.000000 m`) até o ponto mais alto da cabeça/ornamento (`max_z = 1.370000 m`).
     - **Preservação da Faca Original (`KnifePivot` / `ayaka_fantasy_dagger.glb`)**: acoplada à palma da mão direita (`HandR`) com os dedos e polegar curvados ao redor do cabo, acompanhando todos os movimentos e ataques.
     - **Rigging e Shape Keys**: consolidação dos pesos de braços, pernas e saia plissada (`BodyPivot`, `HeadPivot`, `ArmL/R`, `ForeArmL/R`, `HandL/R`, `LegL/R`, `KneeL/R`, `FootL/R`, `PonytailMain`, `TwinTail_L/R`, `BackBowTailL/R`, `RedCordTail_L/R`, `SkirtSide_L/R`) e exportação de 16 *Shape Keys* faciais (`Target_2_GentleSmile` e `Target_12_Blink`).
   - **Localização no Projeto**:
     - Fonte bruta: `external_assets/kamisato_ayaka/extracted_v4_3/神里绫华.pmx`
     - Modelo final integrado: `assets/models/chibi_heroine.glb`

---

### 2.1. Base Facial, Corporal, Olhos, Shape Keys e Esqueleto Anime (Bruxa Morgana)

1. **VRoid Female Anime Base (`fem_vroid.vrm` / `Sendagaya_Shino.vrm` / `Vita.vrm`)**
   - **Nome do Asset**: VRoid Sample Anime Female Base & Facial Rig (`Face.baked`, `Body.baked`, `Hair001.baked`)
   - **Autor**: Pixiv Inc. / VRoid Project & curadoria `madjin/vrm-samples`
   - **URL de Origem**: `https://github.com/madjin/vrm-samples` (`vroid/fem_vroid.vrm`, `vroid/beta/Sendagaya_Shino.vrm`, `vroid/beta/Vita.vrm`)
   - **Licença**: CC0 1.0 / VRoid Studio Free Sample License (livre para modificação, adaptação e redistribuição em jogos)
   - **Modificações Realizadas**:
     - Extração e adaptação da malha facial Anime esculpida (`Face`, 3.150–7.010 polígonos) contendo geometria 3D para olhos, esclera, íris detalhada, highlights oculares, cílios superiores, linha de expressão, sobrancelhas, nariz discreto e boca delicada.
     - Preservação das **42 a 58 Shape Keys (Blendshapes)** faciais para expressões naturais (Piscar, Sorrir, Surpresa, Neutro, Vogais).
     - Adaptação do esqueleto humanoide completo (incluindo `Root`, `Hips`, `Spine`, `Chest`, `UpperChest`, `Neck`, `Head`, `Shoulder`, `UpperArm`, `LowerArm`, `Hand` e **40 ossos de dedos articulados**: Polegar, Indicador, Médio, Anelar e Mínimo em ambas as mãos).
     - Recolorização das íris (azul-gelo cristalino para Ayaka Still; dourado/âmbar arcano para a Bruxa Morgana).
   - **Localização no Projeto**:
     - Fonte bruta: `external_assets/Sendagaya_Shino.vrm`, `external_assets/Vita.vrm`, `external_assets/fem_vroid.vrm`
     - Modelo final integrado: `assets/models/chibi_heroine.glb` e `assets/models/witch_npc.glb`

2. **Seed-san Official VRM Mascot (`Seed-san.vrm`)**
   - **Nome do Asset**: Seed-san VRM 3D Anime Character
   - **Autor**: Virtual Cast Inc. / VRM Consortium (`madjin/vrm-samples`)
   - **URL de Origem**: `https://github.com/madjin/vrm-samples/blob/master/Seed-san/vrm/Seed-san.vrm`
   - **Licença**: CC0 1.0 Universal (Public Domain)
   - **Modificações Realizadas**:
     - Aproveitamento de componentes de acessórios, fitas e referências de topologia de mechas e saia plissada.
   - **Localização no Projeto**: `external_assets/Seed-san.vrm`

---

### 2.2. Cabelos Modulares, Roupas, Saias, Mantos e Botas Anime 3D

3. **M3-Org / CharacterStudio Modular Anime Assets (`memelotsqui/character-assets`)**
   - **Nome do Asset**: Modular VRM/GLB Anime Character Assets (`hair_ponytail.vrm`, `hair_straight.vrm`, `hair_curledbangs.vrm`, `hair_long_witch.vrm`, `dress_top.vrm`, `skirt_pleated.vrm`, `witch_dressrobe.vrm`, `witch_robe.vrm`, `fantasy_boots.vrm`, `dress_boots.vrm`)
   - **Autor**: M3-org (Metaverse Makers) / Webaverse / `memelotsqui`
   - **URL de Origem**: `https://github.com/memelotsqui/character-assets` & `https://github.com/M3-org/CharacterStudio`
   - **Licença**: MIT License / CC0 1.0
   - **Modificações Realizadas**:
     - **Para Ayaka Still**: Combinação e adaptação do cabelo com rabo de cavalo (`hair_ponytail.vrm`, 4.180 faces) + franja hime e mechas laterais (`hair_straight.vrm`, `Sendagaya_Shino`), tingidos em azul-gelo com nuances lilás; integração com vestido estilo kimono/hakama japonês (`dress_top.vrm` + `skirt_pleated.vrm` + placas laterais de armadura samurai *kusazuri*, peitoral azul-marinho com brasão dourado, laço *obi-jime* rosa e detalhes florais de sakura).
     - **Para a Bruxa Morgana**: Combinação de cabelos longos em camadas (`hair_long_witch.vrm` + `Vita.vrm`), vestido longo e manto gótico-fantasia (`witch_dressrobe.vrm`, 5.152 faces + `witch_robe.vrm`, 2.868 faces) e botas de fantasia (`fantasy_boots.vrm`, 2.848 faces), retexturizados em vinho profundo, preto aveludado e ornamentos dourados.
   - **Localização no Projeto**:
     - Fontes brutas: `external_assets/hair_ponytail.vrm`, `external_assets/hair_long_witch.vrm`, `external_assets/witch_dressrobe.vrm`, `external_assets/witch_robe.vrm`, `external_assets/fantasy_boots.vrm`, `external_assets/dress_boots.vrm`
     - Modelos finais integrados: `assets/models/chibi_heroine.glb` e `assets/models/witch_npc.glb`

4. **Webaverse Open Avatars (`citrine.vrm` / `ann.vrm`)**
   - **Nome do Asset**: Citrine & Ann Anime VRM Avatars
   - **Autor**: Webaverse Contributors
   - **URL de Origem**: `https://github.com/webaverse/app/tree/master/public/avatars`
   - **Licença**: MIT License / CC0
   - **Modificações Realizadas**: Aproveitamento de camadas de cabelo, botas e acessórios estilizados.
   - **Localização no Projeto**: `external_assets/citrine.vrm`, `external_assets/ann.vrm`

---

### 2.3. Chapéu de Bruxa, Trajes Arcanos e Adaga de Fantasia RPG

5. **Fantasy Witch Character & Hat (`quaternius_witch.glb`)**
   - **Nome do Asset**: Quaternius Stylized Fantasy Witch (`Witch_Head`, `Witch_Body`, `Witch_Legs`, `Witch_Feet`)
   - **Autor**: Quaternius (Tomás L.) via `Vitexus/ishtaria-client` / Poly Pizza
   - **URL de Origem**: `https://github.com/Vitexus/ishtaria-client/blob/main/assets/quaternius/characters/Models/witch.glb` (Original: `https://quaternius.com`)
   - **Licença**: CC0 1.0 Universal (Public Domain)
   - **Modificações Realizadas**:
     - Extração e refinamento do chapéu de bruxa clássico de aba larga e ponta dobrada com fivela dourada a partir da malha `Witch_Head`, subdividido e texturizado em veludo vinho/carmim com faixa e fivela de ouro arcano.
     - Vinculação ao nó `WitchHatPivot` e ao osso da cabeça da Bruxa Morgana.
   - **Localização no Projeto**:
     - Fonte bruta: `external_assets/quaternius_witch.glb`
     - Modelo final integrado: `assets/models/witch_npc.glb`

6. **Stylized RPG Fantasy Dagger (`rpg_dagger.glb` & `minipoly_dagger_2.glb`)**
   - **Nome do Asset**: Ultimate RPG Items — Fantasy Dagger (`Dagger`, 1.356 vértices / 726 faces) & Minipoly Fantasy Dagger (`dagger_2.glb`, 917 vértices / 716 faces)
   - **Autor**: Quaternius & Minipoly via `Vitexus/ishtaria-client` / Poly Pizza
   - **URL de Origem**:
     - `https://github.com/Vitexus/ishtaria-client/blob/main/assets/quaternius/ultimate-rpg-items/Models/dagger.glb`
     - `https://github.com/Vitexus/ishtaria-client/blob/main/assets/minipoly/weapons/Models/dagger_2.glb`
   - **Licença**: CC0 1.0 Universal (Public Domain)
   - **Modificações Realizadas**:
     - Substituição total da faca antiga da Ayaka pela malha 3D real da adaga de fantasia (`rpg_dagger.glb` combinada com ornamentação japonesa *tantō* real), com lâmina metálica chanfrada de aço prateado-azulado, guarda (*tsuba*) ornamentada em ouro, punho (*tsuka*) trabalhado em azul-marinho e ouro, pomo dourado e brilho arcano sutil.
     - Posicionamento preciso no `weapon_socket` / `KnifePivot` na mão direita da Ayaka, com os 5 dedos articulados envolvendo o punho naturalmente sem interseção.
   - **Localização no Projeto**:
     - Fontes brutas: `external_assets/rpg_dagger.glb`, `external_assets/minipoly_dagger_2.glb`
     - Modelo independente exportado: `assets/models/ayaka_fantasy_dagger.glb`
     - Integrado ao personagem: `assets/models/chibi_heroine.glb`

---

### 2.4. Caveiras e Guardas Esqueletos de Fantasia RPG (`skeleton_enemy.glb`)

7. **KayKit Character Pack: Skeletons 1.0 (`Skeleton_Minion.glb` & `Skeleton_Warrior.glb`)**
   - **Nome do Asset**: KayKit Stylized Fantasy Skeleton (`Skeleton_Minion_Head`, `Skeleton_Minion_Jaw`, `Skeleton_Minion_Eyes`, `Skeleton_Minion_Body`, `Skeleton_Minion_Cloak`, `Skeleton_Minion_ArmLeft/Right`, `Skeleton_Minion_LegLeft/Right`, `skeleton_texture.png`)
   - **Autor**: Kay Lousberg (KayKit Game Assets)
   - **URL de Origem**: `https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0`
   - **Licença**: CC0 1.0 Universal (Public Domain)
   - **Modificações Realizadas**:
     - Reajuste anatômico de proporções entre crânio, caixa torácica, coluna, pelve e membros inferiores/superiores para estética de RPG japonês de fantasia.
     - Adição de 12 dentes anatômicos individualmente esculpidos (`SculptedTeeth`, incisivos e caninos superiores/inferiores) na maxila e mandíbula articulada.
     - Aprimoramento da textura de osso (`skeleton_texture.png`) para tons de marfim envelhecido, bege pergaminho e sombras profundas nas órbitas oculares e cavidade nasal.
     - Integração de espada larga de fantasia (`rpg_sword_2.glb`, Quaternius CC0) na mão óssea direita (`SkelArmR`) e estruturação na hierarquia de pivôs (`SkeletonRoot` -> `SkelSpine` -> `SkelSkull`, `SkelArmL`, `SkelArmR`, `SkelLegL`, `SkelLegR`) compatível com o sistema de patrulha, ataque e desmontagem física de ossos (`triggerBoneDismantle`).
   - **Localização no Projeto**:
     - Fontes brutas: `external_assets/Skeleton_Minion.glb`, `external_assets/Skeleton_Warrior.glb`, `external_assets/rpg_skull_1.glb`, `external_assets/rpg_skull_2.glb`, `external_assets/rpg_sword_2.glb`
     - Modelo final integrado: `assets/models/skeleton_enemy.glb`
