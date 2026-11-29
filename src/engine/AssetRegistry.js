// ============================================================================
// CASTLE KITCHEN: THE LAST RECIPE — PROCEDURAL TEXTURES & 3D ASSET REGISTRY
// ============================================================================
class AssetRegistry {
    constructor() {
        this.loader = new THREE.GLTFLoader();
        this.models = {};
        this.textures = {};
    }

    generateProceduralTextures() {
        // 1. Warm Brown Stone Wall Texture
        const wallCanvas = document.createElement('canvas');
        wallCanvas.width = 256;
        wallCanvas.height = 256;
        const wctx = wallCanvas.getContext('2d');
        wctx.fillStyle = '#2d1e15';
        wctx.fillRect(0, 0, 256, 256);

        const rows = 4;
        const cols = 4;
        const bh = 256 / rows;
        const bw = 256 / cols;
        for (let r = 0; r < rows; r++) {
            const offset = (r % 2) * (bw / 2);
            for (let c = -1; c <= cols; c++) {
                const x = c * bw + offset;
                const y = r * bh;
                const shade = 58 + Math.floor(Math.random() * 22);
                wctx.fillStyle = `rgb(${shade + 14}, ${shade - 4}, ${shade - 18})`;
                wctx.fillRect(x + 3, y + 3, bw - 6, bh - 6);
                // Warm dark oak cracks
                if (Math.random() < 0.35) {
                    wctx.fillStyle = 'rgba(38, 24, 14, 0.45)';
                    wctx.fillRect(x + 8, y + bh - 14, bw - 18, 8);
                }
            }
        }
        const wallTex = new THREE.CanvasTexture(wallCanvas);
        wallTex.wrapS = THREE.RepeatWrapping;
        wallTex.wrapT = THREE.RepeatWrapping;
        this.textures.stoneWall = wallTex;

        // 2. Warm Brown Castle Cobblestone Floor Texture
        const floorCanvas = document.createElement('canvas');
        floorCanvas.width = 256;
        floorCanvas.height = 256;
        const fctx = floorCanvas.getContext('2d');
        fctx.fillStyle = '#20150e';
        fctx.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 4; y++) {
            for (let x = 0; x < 4; x++) {
                const v = 42 + ((x + y) % 2) * 10 + Math.floor(Math.random() * 8);
                fctx.fillStyle = `rgb(${v + 12}, ${v - 2}, ${v - 14})`;
                fctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
            }
        }
        const floorTex = new THREE.CanvasTexture(floorCanvas);
        floorTex.wrapS = THREE.RepeatWrapping;
        floorTex.wrapT = THREE.RepeatWrapping;
        floorTex.repeat.set(16, 16);
        this.textures.stoneFloor = floorTex;
    }

    async loadAll(onProgress) {
        this.generateProceduralTextures();
        const manifest = [
            { key: 'heroine', url: 'assets/models/chibi_heroine.glb' },
            { key: 'skeleton', url: 'assets/models/skeleton_enemy.glb' },
            { key: 'web', url: 'assets/models/spider_web.glb' },
            { key: 'fungus', url: 'assets/models/toxic_fungus.glb' },
            { key: 'medicine', url: 'assets/models/medicine_potion.glb' },
            { key: 'cauldron', url: 'assets/models/cooking_cauldron.glb' },
            { key: 'barrel', url: 'assets/models/prop_barrel.glb' },
            { key: 'candelabra', url: 'assets/models/prop_candelabra.glb' },
            { key: 'npc_witch', url: 'assets/models/witch_npc.glb' },
            { key: 'npc_friend', url: 'assets/models/witch_npc.glb' },
            { key: 'ing_mushroom', url: 'assets/models/ing_mushroom.glb' },
            { key: 'ing_carrot', url: 'assets/models/ing_carrot.glb' },
            { key: 'ing_onion', url: 'assets/models/ing_onion.glb' },
            { key: 'ing_meat', url: 'assets/models/ing_meat.glb' },
            { key: 'ing_herb', url: 'assets/models/ing_herb.glb' },
            { key: 'ing_crystal', url: 'assets/models/ing_crystal.glb' },
            { key: 'dagger', url: 'assets/models/ayaka_fantasy_dagger.glb' }
        ];

        const cacheBust = `?v=${Date.now()}`;
        let loadedCount = 0;
        for (const item of manifest) {
            await new Promise((resolve) => {
                this.loader.load(
                    item.url + cacheBust,
                    (gltf) => {
                        gltf.scene.traverse((child) => {
                            if (child.isMesh) {
                                child.castShadow = true;
                                child.receiveShadow = true;
                            }
                        });
                        this.models[item.key] = gltf.scene;
                        loadedCount++;
                        if (onProgress) onProgress(loadedCount / manifest.length, item.key);
                        resolve();
                    },
                    undefined,
                    (err) => {
                        console.warn(`Failed to load ${item.url}:`, err);
                        loadedCount++;
                        resolve();
                    }
                );
            });
        }
    }

    cloneModel(key) {
        const orig = this.models[key];
        if (!orig) {
            const fallback = new THREE.Group();
            const m = new THREE.Mesh(
                new THREE.SphereGeometry(0.3, 12, 12),
                new THREE.MeshStandardMaterial({ color: 0xd98b45 })
            );
            fallback.add(m);
            return fallback;
        }
        return this._cloneWithSkeleton(orig);
    }

    _cloneWithSkeleton(source) {
        const sourceLookup = new Map();
        const cloneLookup = new Map();
        const clone = source.clone(true);

        const parallelTraverse = (a, b, callback) => {
            callback(a, b);
            for (let i = 0; i < a.children.length; i++) {
                parallelTraverse(a.children[i], b.children[i], callback);
            }
        };

        parallelTraverse(source, clone, (sourceNode, clonedNode) => {
            cloneLookup.set(sourceNode, clonedNode);
            sourceLookup.set(clonedNode, sourceNode);
        });

        clone.traverse((node) => {
            if (!node.isSkinnedMesh) return;
            const sourceMesh = sourceLookup.get(node);
            const sourceBones = sourceMesh.skeleton.bones;

            node.skeleton = sourceMesh.skeleton.clone();
            node.bindMatrix.copy(sourceMesh.bindMatrix);
            node.skeleton.bones = sourceBones.map((bone) => cloneLookup.get(bone));
            node.bind(node.skeleton, node.bindMatrix);
            node.frustumCulled = false;
        });

        return clone;
    }
}

window.Assets = new AssetRegistry();
