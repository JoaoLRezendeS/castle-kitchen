// ============================================================================
// CASTLE KITCHEN: THE LAST RECIPE — 3D CASTLE BUILDER & LEVEL MANAGER
// ============================================================================
class CastleBuilder {
    constructor(scene) {
        this.scene = scene;
        this.tileSize = 3.2;
        this.wallHeight = 3.8;
        this.levelGroup = new THREE.Group();
        this.scene.add(this.levelGroup);

        // Collections
        this.wallBoxes = [];      // { minX, maxX, minZ, maxZ }
        this.webs = [];           // { mesh, x, z, isBlocking, isCut, cutAnim }
        this.fungi = [];          // { mesh, x, z, sporeParticles }
        this.medicines = [];      // { mesh, x, z, isExpired, collected }
        this.barrels = [];        // { mesh, x, z, destroyed }
        this.ingredients = [];    // { mesh, id, name, icon, x, z, collected, collectAnim }
        this.enemies = [];        // SkeletonEnemy instances
        this.torchLights = [];    // { light, baseIntensity, phase }
        this.cauldron = null;     // { mesh, x, z }
        this.captiveNpc = null;   // { mesh, x, z, dialogue }
        this.dustSystem = null;
    }

    clearLevel() {
        for (const e of this.enemies) {
            e.destroy();
        }
        this.enemies = [];
        while (this.levelGroup.children.length > 0) {
            this.levelGroup.remove(this.levelGroup.children[0]);
        }
        this.wallBoxes = [];
        this.webs = [];
        this.fungi = [];
        this.medicines = [];
        this.barrels = [];
        this.ingredients = [];
        this.torchLights = [];
        this.cauldron = null;
        this.captiveNpc = null;
        this.dustSystem = null;
    }

    buildStage(levelConfig) {
        this.clearLevel();

        const grid = levelConfig.grid;
        const rows = grid.length;
        const cols = grid[0].length;
        const ts = this.tileSize;
        const halfW = (cols * ts) / 2;
        const halfD = (rows * ts) / 2;

        // Update Scene Atmosphere
        this.scene.background = new THREE.Color(levelConfig.fogColor);
        this.scene.fog = new THREE.FogExp2(levelConfig.fogColor, 0.045);

        // Floor Plane
        const floorGeo = new THREE.PlaneGeometry(cols * ts, rows * ts);
        floorGeo.rotateX(-Math.PI / 2);
        const floorMat = new THREE.MeshStandardMaterial({
            map: window.Assets.textures.stoneFloor,
            roughness: 0.85,
            metalness: 0.1
        });
        const floorMesh = new THREE.Mesh(floorGeo, floorMat);
        floorMesh.receiveShadow = true;
        this.levelGroup.add(floorMesh);

        // Ceiling Beams / Dark Vaulted Roof Hints
        const wallGeo = new THREE.BoxGeometry(ts, this.wallHeight, ts);
        const wallMat = new THREE.MeshStandardMaterial({
            map: window.Assets.textures.stoneWall,
            roughness: 0.88,
            metalness: 0.08
        });

        const pillarGeo = new THREE.CylinderGeometry(0.24, 0.28, this.wallHeight, 10);
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1a1622, roughness: 0.8 });

        let spawnPos = { x: 0, z: 0 };

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const ch = grid[r][c];
                const wx = c * ts - halfW + ts / 2;
                const wz = r * ts - halfD + ts / 2;

                if (ch === '#') {
                    // Castle Stone Wall Block
                    const wall = new THREE.Mesh(wallGeo, wallMat);
                    wall.position.set(wx, this.wallHeight / 2, wz);
                    wall.castShadow = true;
                    wall.receiveShadow = true;
                    this.levelGroup.add(wall);

                    // Corner stone trim pillar
                    const pil = new THREE.Mesh(pillarGeo, pillarMat);
                    pil.position.set(wx + ts * 0.45, this.wallHeight / 2, wz + ts * 0.45);
                    this.levelGroup.add(pil);

                    this.wallBoxes.push({
                        minX: wx - ts / 2,
                        maxX: wx + ts / 2,
                        minZ: wz - ts / 2,
                        maxZ: wz + ts / 2,
                        isWall: true
                    });
                } else if (ch === 'S') {
                    // Player Spawn + Cooking Cauldron + Captive Friend
                    spawnPos = { x: wx, z: wz + 1.1 };

                    const cauldronMesh = window.Assets.cloneModel('cauldron');
                    cauldronMesh.position.set(wx, 0, wz - 0.5);
                    this.levelGroup.add(cauldronMesh);

                    const fireLight = new THREE.PointLight(0xff7722, 1.8, 11);
                    fireLight.position.set(wx, 1.2, wz - 0.5);
                    this.levelGroup.add(fireLight);
                    this.torchLights.push({ light: fireLight, baseIntensity: 1.8, phase: 0 });

                    this.cauldron = { mesh: cauldronMesh, x: wx, z: wz - 0.5 };

                    // Morgana, the Cauldron Witch NPC next to the cauldron
                    const npcMesh = window.Assets.cloneModel('npc_witch') || window.Assets.cloneModel('npc_friend');
                    npcMesh.position.set(wx - 1.35, 0, wz - 0.45);
                    npcMesh.rotation.y = 0.55;
                    this.levelGroup.add(npcMesh);
                    this.captiveNpc = {
                        mesh: npcMesh,
                        x: wx - 1.35,
                        z: wz - 0.45,
                        dialogue: levelConfig.npcDialogue
                    };
                } else if (ch === 'W' || ch === 'w') {
                    // Blocking Web ('W') or Slowing Web ('w')
                    const isBlocking = (ch === 'W');
                    const webMesh = window.Assets.cloneModel('web');
                    webMesh.position.set(wx, 0, wz);
                    // Orient web across the corridor passage
                    const horizWall = (c > 0 && grid[r][c - 1] === '#') || (c < cols - 1 && grid[r][c + 1] === '#');
                    if (!horizWall) {
                        webMesh.rotation.y = Math.PI / 2;
                    }
                    if (!isBlocking) {
                        webMesh.scale.set(0.85, 0.65, 0.85);
                    }
                    this.levelGroup.add(webMesh);
                    this.webs.push({
                        mesh: webMesh,
                        x: wx,
                        z: wz,
                        isBlocking: isBlocking,
                        isCut: false,
                        cutAnim: 0,
                        minX: wx - ts * 0.45,
                        maxX: wx + ts * 0.45,
                        minZ: wz - ts * 0.45,
                        maxZ: wz + ts * 0.45
                    });
                } else if (ch === 'F') {
                    // Toxic Fungus Cluster
                    const funMesh = window.Assets.cloneModel('fungus');
                    funMesh.position.set(wx, 0, wz);
                    funMesh.rotation.y = Math.random() * Math.PI * 2;
                    this.levelGroup.add(funMesh);

                    // Eerie purple bioluminescent glow
                    const sporeLight = new THREE.PointLight(0x9b26ff, 0.9, 5.5);
                    sporeLight.position.set(wx, 0.65, wz);
                    this.levelGroup.add(sporeLight);

                    this.fungi.push({
                        mesh: funMesh,
                        x: wx,
                        z: wz,
                        radius: 1.35
                    });
                } else if (ch === 'M') {
                    // Ancient Medicine Flask (20% chance of being expired with unpredictable effect!)
                    const medMesh = window.Assets.cloneModel('medicine');
                    medMesh.position.set(wx, 0.15, wz);
                    this.levelGroup.add(medMesh);
                    const isExpired = Math.random() < 0.22;
                    this.medicines.push({
                        mesh: medMesh,
                        x: wx,
                        z: wz,
                        isExpired: isExpired,
                        collected: false
                    });
                } else if (ch === 'B') {
                    // Destructible Castle Barrel
                    const barMesh = window.Assets.cloneModel('barrel');
                    barMesh.position.set(wx, 0, wz);
                    this.levelGroup.add(barMesh);
                    this.barrels.push({
                        mesh: barMesh,
                        x: wx,
                        z: wz,
                        destroyed: false,
                        radius: 0.55
                    });
                } else if (ch === 'C') {
                    // Candelabra with warm flickering light
                    const candMesh = window.Assets.cloneModel('candelabra');
                    candMesh.position.set(wx, 0, wz);
                    this.levelGroup.add(candMesh);
                    const tLight = new THREE.PointLight(0xff9d3b, 1.35, 10.5);
                    tLight.position.set(wx, 1.65, wz);
                    this.levelGroup.add(tLight);
                    this.torchLights.push({
                        light: tLight,
                        baseIntensity: 1.35,
                        phase: Math.random() * 10
                    });
                } else if (ch === 'E' || ch === 'P' || ch === 'G') {
                    const bMap = { 'E': 'IDLE_AMBUSH', 'P': 'PATROL', 'G': 'GUARDIAN' };
                    const skel = new window.SkeletonEnemy(this.scene, wx, wz, bMap[ch], levelConfig.levelNumber);
                    this.enemies.push(skel);
                } else if (ch === 'U') {
                    const mummy = new window.MummyEnemy(this.scene, wx, wz, levelConfig.levelNumber);
                    this.enemies.push(mummy);
                } else if (['1', '2', '3', '4', '5'].includes(ch)) {
                    const ingKey = levelConfig.slotMapping[ch];
                    const cat = window.INGREDIENT_CATALOG[ingKey];
                    if (cat) {
                        const ingMesh = window.Assets.cloneModel(`ing_${cat.id}`);
                        ingMesh.position.set(wx, 0.22, wz);
                        // Add subtle glowing ring under the ingredient for clear identification
                        const ringGeo = new THREE.RingGeometry(0.28, 0.38, 20);
                        ringGeo.rotateX(-Math.PI / 2);
                        const ringMat = new THREE.MeshBasicMaterial({
                            color: cat.color,
                            side: THREE.DoubleSide,
                            transparent: true,
                            opacity: 0.65
                        });
                        const ring = new THREE.Mesh(ringGeo, ringMat);
                        ring.position.y = -0.18;
                        ingMesh.add(ring);

                        this.levelGroup.add(ingMesh);
                        this.ingredients.push({
                            mesh: ingMesh,
                            id: cat.id,
                            name: cat.name,
                            modelKey: cat.modelKey,
                            x: wx,
                            z: wz,
                            collected: false,
                            collectAnim: 0
                        });
                    }
                }
            }
        }

        // Atmospheric Floating Dust Particles inside the Castle
        const dustCount = 220;
        const dustGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(dustCount * 3);
        for (let i = 0; i < dustCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * cols * ts;
            positions[i * 3 + 1] = 0.3 + Math.random() * 3.0;
            positions[i * 3 + 2] = (Math.random() - 0.5) * rows * ts;
        }
        dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const dustMat = new THREE.PointsMaterial({
            color: 0xe8cfa8,
            size: 0.06,
            transparent: true,
            opacity: 0.45
        });
        this.dustSystem = new THREE.Points(dustGeo, dustMat);
        this.levelGroup.add(this.dustSystem);

        return spawnPos;
    }

    checkCollision(x, z, radius, ignoreBarrels = false) {
        // Wall AABB collision
        for (const b of this.wallBoxes) {
            const closestX = Math.max(b.minX, Math.min(x, b.maxX));
            const closestZ = Math.max(b.minZ, Math.min(z, b.maxZ));
            const distSq = (x - closestX) ** 2 + (z - closestZ) ** 2;
            if (distSq < radius * radius) return true;
        }
        // Blocking Spider Webs that haven't been cut yet
        for (const w of this.webs) {
            if (w.isBlocking && !w.isCut) {
                const closestX = Math.max(w.minX, Math.min(x, w.maxX));
                const closestZ = Math.max(w.minZ, Math.min(z, w.maxZ));
                const distSq = (x - closestX) ** 2 + (z - closestZ) ** 2;
                if (distSq < radius * radius) return true;
            }
        }
        // Unbroken Barrels
        if (!ignoreBarrels) {
            for (const bar of this.barrels) {
                if (!bar.destroyed) {
                    const d = Math.hypot(x - bar.x, z - bar.z);
                    if (d < radius + bar.radius) return true;
                }
            }
        }
        // Cauldron collision
        if (this.cauldron) {
            const dc = Math.hypot(x - this.cauldron.x, z - this.cauldron.z);
            if (dc < radius + 0.62) return true;
        }
        return false;
    }

    updateEnvironment(dt, time) {
        // Flicker torches & cauldron fire
        for (const t of this.torchLights) {
            t.light.intensity = t.baseIntensity + Math.sin(time * 9 + t.phase) * 0.18 + Math.cos(time * 15 + t.phase) * 0.08;
        }

        // Rotate & bob collectable ingredients & medicine bottles
        for (const ing of this.ingredients) {
            if (!ing.collected) {
                ing.mesh.rotation.y += dt * 1.8;
                ing.mesh.position.y = 0.22 + Math.sin(time * 3.2 + ing.x) * 0.07;
            } else if (ing.collectAnim > 0) {
                ing.collectAnim -= dt * 3.5;
                ing.mesh.position.y += dt * 2.8;
                ing.mesh.scale.setScalar(Math.max(0.001, ing.collectAnim));
                if (ing.collectAnim <= 0) ing.mesh.visible = false;
            }
        }

        for (const med of this.medicines) {
            if (!med.collected) {
                med.mesh.rotation.y += dt * 2.0;
                med.mesh.position.y = 0.18 + Math.sin(time * 3.5 + med.z) * 0.06;
            }
        }

        // Animate cut webs shrinking/dissolving
        for (const w of this.webs) {
            if (w.isCut && w.cutAnim > 0) {
                w.cutAnim -= dt * 4.0;
                w.mesh.scale.setScalar(Math.max(0.001, w.cutAnim));
                if (w.cutAnim <= 0) w.mesh.visible = false;
            }
        }

        // Pulse toxic fungi slightly
        for (const f of this.fungi) {
            const s = 1.0 + Math.sin(time * 3.0 + f.x) * 0.04;
            f.mesh.scale.set(s, s, s);
        }

        // Idle animation for Morgana, the Cauldron Witch (breathing + stirring potion ladle)
        if (this.captiveNpc && this.captiveNpc.mesh) {
            this.captiveNpc.mesh.position.y = Math.sin(time * 2.2) * 0.035;
            const ladle = this.captiveNpc.mesh.getObjectByName('LadlePivot');
            if (ladle) {
                ladle.rotation.z = -0.3 + Math.sin(time * 2.8) * 0.18;
                ladle.rotation.x = 0.2 + Math.cos(time * 2.8) * 0.18;
            }
        }

        // Drift dust particles
        if (this.dustSystem) {
            this.dustSystem.rotation.y += dt * 0.03;
        }
    }
}

window.CastleBuilder = CastleBuilder;
