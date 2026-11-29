// ============================================================================
// CASTLE KITCHEN: THE LAST RECIPE — 3D MODELED ITEM THUMBNAIL RENDERER
// ============================================================================
class ItemIconRenderer {
    constructor() {
        this.icons = {};
    }

    generateAll() {
        if (!window.Assets || !window.Assets.models) return;

        const size = 96;
        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            preserveDrawingBuffer: true
        });
        renderer.setSize(size, size);
        renderer.setPixelRatio(1);
        renderer.setClearColor(0x000000, 0);

        const scene = new THREE.Scene();
        const ambient = new THREE.AmbientLight(0xfff1dc, 1.35);
        scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xffe0b2, 1.25);
        keyLight.position.set(2.5, 4.0, 3.2);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xd49b6a, 0.55);
        rimLight.position.set(-2.5, 1.5, -2.0);
        scene.add(rimLight);

        const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 50);

        const keys = [
            'ing_mushroom',
            'ing_carrot',
            'ing_onion',
            'ing_meat',
            'ing_herb',
            'ing_crystal',
            'cauldron',
            'medicine',
            'dagger',
            'barrel',
            'web',
            'skeleton',
            'fungus'
        ];

        for (const key of keys) {
            if (!window.Assets.models[key]) continue;

            const wrapper = new THREE.Group();
            const clone = window.Assets.cloneModel(key);
            clone.rotation.y = 0.55;
            if (key === 'dagger') {
                clone.rotation.z = -0.65;
                clone.rotation.x = 0.25;
            }
            wrapper.add(clone);
            scene.add(wrapper);

            // Center and fit bounding box cleanly inside camera frustum
            const box = new THREE.Box3().setFromObject(wrapper);
            const center = new THREE.Vector3();
            const dims = new THREE.Vector3();
            box.getCenter(center);
            box.getSize(dims);

            wrapper.position.sub(center);

            const maxDim = Math.max(dims.x, dims.y, dims.z, 0.15);
            const dist = (maxDim / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.48;
            camera.position.set(0, maxDim * 0.18, dist);
            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
            this.icons[key] = renderer.domElement.toDataURL('image/png');

            scene.remove(wrapper);
        }

        renderer.dispose();
    }

    get(key) {
        return this.icons[key] || '';
    }
}

window.ItemIcons = new ItemIconRenderer();
