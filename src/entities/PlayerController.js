// ============================================================================
// CASTLE KITCHEN: THE LAST RECIPE — ENHANCED CHIBI HEROINE CONTROLLER & ANIMATOR
// ============================================================================
class PlayerController {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.scene.add(this.group);

        // Visual pivot wraps and normalizes any GLB (e.g. Sketchfab girl_anime.glb in cm -> 1.38m grounded at y=0)
        this.visualPivot = new THREE.Group();
        this.group.add(this.visualPivot);

        this.model = window.Assets.cloneModel('heroine');
        this.model.rotation.y = 0;

        const rawBox = new THREE.Box3().setFromObject(this.model);
        const rawSize = new THREE.Vector3();
        const rawCenter = new THREE.Vector3();
        rawBox.getSize(rawSize);
        rawBox.getCenter(rawCenter);

        const targetHeight = 1.38;
        const normScale = rawSize.y > 0.001 ? targetHeight / rawSize.y : 1.0;
        this.model.scale.setScalar(normScale);
        this.model.position.set(
            -rawCenter.x * normScale,
            -rawBox.min.y * normScale,
            -rawCenter.z * normScale
        );
        this.visualPivot.add(this.model);

        // Attach Kitchen Dagger at right hand if the GLB doesn't provide KnifePivot
        this.externalKnifePivot = null;
        if (!this.model.getObjectByName('KnifePivot') && window.Assets.models.dagger) {
            this.externalKnifePivot = new THREE.Group();
            this.externalKnifePivot.position.set(-0.35, 0.55, 0.06);
            const daggerMesh = window.Assets.cloneModel('dagger');
            daggerMesh.scale.setScalar(1.05);
            daggerMesh.rotation.set(Math.PI * 0.22, 0, 0.42);
            this.externalKnifePivot.add(daggerMesh);
            this.visualPivot.add(this.externalKnifePivot);
        }

        // Find Hierarchical Rig Nodes exported from Blender
        this.parts = {
            body: this.model.getObjectByName('BodyPivot') || this.model,
            head: this.model.getObjectByName('HeadPivot'),
            armL: this.model.getObjectByName('ArmL'),
            armR: this.model.getObjectByName('ArmR'),
            legL: this.model.getObjectByName('LegL'),
            legR: this.model.getObjectByName('LegR'),
            knife: this.model.getObjectByName('KnifePivot'),
            tailL: this.model.getObjectByName('TwinTail_L'),
            tailR: this.model.getObjectByName('TwinTail_R'),
            tailTipL: this.model.getObjectByName('TwinTailTip_L'),
            tailTipR: this.model.getObjectByName('TwinTailTip_R'),
            ahoge: this.model.getObjectByName('Ahoge'),
            eyeIrisL: this.model.getObjectByName('EyeIris_L'),
            eyeIrisR: this.model.getObjectByName('EyeIris_R'),
            eyePupilL: this.model.getObjectByName('EyePupil_L'),
            eyePupilR: this.model.getObjectByName('EyePupil_R'),
            eyeWhiteL: this.model.getObjectByName('EyeWhite_L'),
            eyeWhiteR: this.model.getObjectByName('EyeWhite_R'),
            eyelashL: this.model.getObjectByName('Eyelash_L'),
            eyelashR: this.model.getObjectByName('Eyelash_R'),
            eyebrowL: this.model.getObjectByName('Eyebrow_L'),
            eyebrowR: this.model.getObjectByName('Eyebrow_R'),
            skirtOuter: this.model.getObjectByName('SkirtOuter'),
            skirtTrim: this.model.getObjectByName('SkirtTrim'),
            petticoat: this.model.getObjectByName('PetticoatFrill'),
            hipPouch: this.model.getObjectByName('HipPouch'),
            backBowTailL: this.model.getObjectByName('BackBowTailL'),
            backBowTailR: this.model.getObjectByName('BackBowTailR'),
            redCordTailL: this.model.getObjectByName('RedCordTail_L'),
            redCordTailR: this.model.getObjectByName('RedCordTail_R')
        };

        // Upgrade Model Materials & Enable Real-Time Shadows
        this.upgradeMaterials();

        // Soft Radial Ground Contact Shadow (grounds character in 3D)
        this.createGroundShadow();

        // Multi-Layered Luminous Blade Slash Arc
        this.createSlashEffect();

        // Footstep Dust & Spark Particles
        this.createFootstepParticles();

        // Contamination Spores Aura
        this.createSporeEffect();

        // Soft Warm Lantern Light attached to Heroine
        this.lantern = new THREE.PointLight(0xffdfb8, 0.78, 11.0);
        this.lantern.position.set(0, 1.85, 0.45);
        this.group.add(this.lantern);

        // Procedural Blinking State
        this.blinkTimer = 3.2;
        this.blinkDuration = 0;

        // Inertial Secondary Physics tracking
        this.prevFacingAngle = 0;
        this.turnAngularVel = 0;
        this.tailSpringL = 0;
        this.tailSpringR = 0;
        this.ahogeSpring = 0;

        // Combo Attack Tracking
        this.comboIndex = 0;
        this.comboWindowTimer = 0;

        this.resetStats();
    }

    _createToonGradientMap() {
        // Soft 2-band anime cel-shading gradient matching Sketchfab Girl_Anime flat cartoon look
        const colors = new Uint8Array([
            190, 190, 190, 255,
            255, 255, 255, 255
        ]);
        const gradientMap = new THREE.DataTexture(colors, 2, 1, THREE.RGBAFormat);
        gradientMap.minFilter = THREE.NearestFilter;
        gradientMap.magFilter = THREE.NearestFilter;
        gradientMap.generateMipmaps = false;
        gradientMap.needsUpdate = true;
        return gradientMap;
    }

    upgradeMaterials() {
        if (!this.model) return;
        const toonGrad = this._createToonGradientMap();

        this.model.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;

                // Preserve KHR_materials_unlit (MeshBasicMaterial) from Sketchfab girl_anime.glb,
                // strip uninitialized Maya vertex colors (COLOR_0 zeros), and convert linear baseColor to sRGB!
                if (child.material && child.material.isMeshBasicMaterial) {
                    child.material = child.material.clone();
                    child.material.vertexColors = false;
                    child.material.color.convertLinearToSRGB();
                    child.material.needsUpdate = true;
                    return;
                }

                if (child.material) {
                    const orig = child.material;
                    const mname = (orig.name || child.name || '').toLowerCase();

                    // Metallic Kitchen Knife Blade & Guard
                    if (mname.includes('knifeblade') || mname.includes('steel') || mname.includes('blade')) {
                        orig.metalness = 0.92;
                        orig.roughness = 0.14;
                        orig.color.setHex(0xf4f8ff);
                        return;
                    }
                    if (mname.includes('knifeguard') || mname.includes('gold')) {
                        orig.metalness = 0.85;
                        orig.roughness = 0.22;
                        orig.color.setHex(0xffcf48);
                        return;
                    }

                    const toonMat = new THREE.MeshToonMaterial({
                        name: orig.name,
                        color: orig.color ? orig.color.clone() : new THREE.Color(0xffffff),
                        map: orig.map || null,
                        gradientMap: toonGrad,
                        skinning: !!child.isSkinnedMesh,
                        transparent: orig.transparent,
                        opacity: orig.opacity,
                        side: orig.side
                    });

                    // Girl_Anime Red Eyes & Highlights
                    if (mname.includes('eyeiris')) {
                        toonMat.color.setHex(0xe81212);
                        toonMat.emissive.setHex(0x8a0606);
                        toonMat.emissiveIntensity = 0.28;
                    } else if (mname.includes('eyewhite')) {
                        toonMat.color.setHex(0xfcfcfc);
                        toonMat.emissive.setHex(0xffffff);
                        toonMat.emissiveIntensity = 0.12;
                    } else if (mname.includes('eyeshine')) {
                        toonMat.color.setHex(0xffffff);
                        toonMat.emissive.setHex(0xffffff);
                        toonMat.emissiveIntensity = 1.25;
                    } else if (mname.includes('eyepupil') || mname.includes('eyelashink')) {
                        toonMat.color.setHex(0x0a0a0c);
                    }
                    // Reddish-Chestnut Long Hair (deep warm chestnut-red under torchlight)
                    else if (mname.includes('girlhairinner')) {
                        toonMat.color.setHex(0x4a1a12);
                        toonMat.emissive.setHex(0x100403);
                        toonMat.emissiveIntensity = 0.06;
                    } else if (mname.includes('girlhair')) {
                        toonMat.color.setHex(0x6b2c20);
                        toonMat.emissive.setHex(0x180705);
                        toonMat.emissiveIntensity = 0.08;
                    }
                    // Warm Peach Anime Skin
                    else if (mname.includes('girlskinneck')) {
                        toonMat.color.setHex(0xe6b998);
                        toonMat.emissive.setHex(0x1c120b);
                        toonMat.emissiveIntensity = 0.08;
                    } else if (mname.includes('skin')) {
                        toonMat.color.setHex(0xffd7b8);
                        toonMat.emissive.setHex(0x22170f);
                        toonMat.emissiveIntensity = 0.08;
                    }
                    // Charcoal-Black Long-Sleeve Shirt
                    else if (mname.includes('girlshirt')) {
                        toonMat.color.setHex(0x1e1e22);
                        toonMat.emissive.setHex(0x060608);
                        toonMat.emissiveIntensity = 0.05;
                    }
                    // Bright Solid Red Mini-Skirt
                    else if (mname.includes('girlskirt')) {
                        toonMat.color.setHex(0xe21010);
                        toonMat.emissive.setHex(0x280303);
                        toonMat.emissiveIntensity = 0.14;
                    }
                    // Clean White Knee-High Socks
                    else if (mname.includes('girlsocks')) {
                        toonMat.color.setHex(0xf2f2f5);
                        toonMat.emissive.setHex(0x18181c);
                        toonMat.emissiveIntensity = 0.08;
                    }

                    child.material = toonMat;
                }
            }
        });
    }

    createGroundShadow() {
        const shadowCanvas = document.createElement('canvas');
        shadowCanvas.width = 64;
        shadowCanvas.height = 64;
        const ctx = shadowCanvas.getContext('2d');
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.72)');
        grad.addColorStop(0.4, 'rgba(0, 0, 0, 0.40)');
        grad.addColorStop(0.8, 'rgba(0, 0, 0, 0.12)');
        grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);

        const shadowTex = new THREE.CanvasTexture(shadowCanvas);
        const shadowGeo = new THREE.PlaneGeometry(0.85, 0.85);
        shadowGeo.rotateX(-Math.PI / 2);
        this.groundShadow = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            opacity: 0.85,
            depthWrite: false
        }));
        this.groundShadow.position.y = 0.015;
        this.group.add(this.groundShadow);
    }

    createSlashEffect() {
        // Multi-layered Glowing Blade Crescent
        this.slashGroup = new THREE.Group();
        this.slashGroup.position.set(0, 0.85, 0.75);

        // 1. Hot white-cyan inner crescent
        const innerGeo = new THREE.RingGeometry(0.65, 1.45, 24, 1, -Math.PI * 0.45, Math.PI * 0.90);
        innerGeo.rotateX(-Math.PI / 2);
        this.slashMat = new THREE.MeshBasicMaterial({
            color: 0xe0faff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.0,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.slashMesh = new THREE.Mesh(innerGeo, this.slashMat);
        this.slashGroup.add(this.slashMesh);

        // 2. Azure outer glow wave
        const outerGeo = new THREE.RingGeometry(1.25, 1.85, 24, 1, -Math.PI * 0.48, Math.PI * 0.95);
        outerGeo.rotateX(-Math.PI / 2);
        this.slashOuterMat = new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.0,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.slashOuterMesh = new THREE.Mesh(outerGeo, this.slashOuterMat);
        this.slashGroup.add(this.slashOuterMesh);

        this.group.add(this.slashGroup);
    }

    createFootstepParticles() {
        this.dustGroup = new THREE.Group();
        this.dustParticles = [];
        const dustGeo = new THREE.SphereGeometry(0.045, 6, 6);
        for (let i = 0; i < 14; i++) {
            const mat = new THREE.MeshBasicMaterial({
                color: 0xffe8a3,
                transparent: true,
                opacity: 0.0,
                depthWrite: false
            });
            const p = new THREE.Mesh(dustGeo, mat);
            p.visible = false;
            this.dustGroup.add(p);
            this.dustParticles.push({
                mesh: p,
                vx: 0,
                vy: 0,
                vz: 0,
                life: 0,
                maxLife: 0.35
            });
        }
        this.scene.add(this.dustGroup);
    }

    spawnFootstepDust(x, z, intensity = 1.0) {
        for (let i = 0; i < 2; i++) {
            const p = this.dustParticles.find(dp => dp.life <= 0);
            if (!p) break;
            p.life = p.maxLife;
            p.mesh.visible = true;
            p.mesh.material.opacity = 0.55 * intensity;
            p.mesh.position.set(
                x + (Math.random() - 0.5) * 0.18,
                0.06,
                z + (Math.random() - 0.5) * 0.18
            );
            p.mesh.scale.setScalar(0.7 + Math.random() * 0.6);
            p.vx = (Math.random() - 0.5) * 0.6;
            p.vy = 0.4 + Math.random() * 0.4;
            p.vz = (Math.random() - 0.5) * 0.6;
        }
    }

    updateFootstepDust(dt) {
        for (const p of this.dustParticles) {
            if (p.life > 0) {
                p.life -= dt;
                const progress = Math.max(0, p.life / p.maxLife);
                p.mesh.material.opacity = progress * 0.55;
                p.mesh.position.x += p.vx * dt;
                p.mesh.position.y += p.vy * dt;
                p.mesh.position.z += p.vz * dt;
                p.mesh.scale.multiplyScalar(1.0 + dt * 1.5);
                if (p.life <= 0) p.mesh.visible = false;
            }
        }
    }

    createSporeEffect() {
        this.sporeGroup = new THREE.Group();
        const sporeGeo = new THREE.SphereGeometry(0.045, 8, 8);
        const sporeMat = new THREE.MeshBasicMaterial({
            color: 0xc084fc,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending
        });
        for (let i = 0; i < 10; i++) {
            const sp = new THREE.Mesh(sporeGeo, sporeMat);
            this.sporeGroup.add(sp);
        }
        this.sporeGroup.visible = false;
        this.group.add(this.sporeGroup);
    }

    resetStats() {
        this.hp = 100;
        this.maxHp = 100;
        this.contamination = 0;
        this.energy = 100;
        this.maxEnergy = 100;

        this.velocity = new THREE.Vector3();
        this.facingAngle = 0;
        this.prevFacingAngle = 0;
        this.radius = 0.42;

        this.animTime = 0;
        this.attackTimer = 0;
        this.attackCooldown = 0;
        this.dodgeTimer = 0;
        this.dodgeCooldown = 0;
        this.hurtTimer = 0;
        this.collectTimer = 0;
        this.isVictory = false;
        this.isDead = false;
        this.inSlowWeb = false;
        this.diseaseState = 'SAUDÁVEL';
        this.expression = 'Determinada';

        this.comboIndex = 0;
        this.comboWindowTimer = 0;

        if (this.visualPivot) {
            this.visualPivot.rotation.set(0, 0, 0);
            this.visualPivot.position.set(0, 0, 0);
        }
    }

    setPosition(x, z) {
        this.group.position.set(x, 0, z);
        this.velocity.set(0, 0, 0);
    }

    triggerAttack() {
        if (this.attackCooldown > 0 || this.isDead || this.isVictory) return false;

        // Combo progression (3-hit rhythm)
        if (this.comboWindowTimer > 0) {
            this.comboIndex = (this.comboIndex + 1) % 3;
        } else {
            this.comboIndex = 0;
        }

        this.attackTimer = 0.28;
        this.attackCooldown = 0.32;
        this.comboWindowTimer = 0.65;

        // Adjust slash orientation by combo hit
        this.slashMat.opacity = 0.95;
        this.slashOuterMat.opacity = 0.75;
        if (this.comboIndex === 0) {
            // Horizontal slash
            this.slashGroup.rotation.set(0, -0.4, 0);
        } else if (this.comboIndex === 1) {
            // Upward diagonal slash
            this.slashGroup.rotation.set(0.3, 0.4, -0.4);
        } else {
            // Whirlwind 360 slice
            this.slashGroup.rotation.set(-0.1, 0, 0);
        }

        window.SoundManager.playKnifeSlash();
        return true;
    }

    triggerDodge() {
        if (this.dodgeCooldown > 0 || this.energy < 20 || this.isDead || this.isVictory) return false;
        this.energy = Math.max(0, this.energy - 20);
        this.dodgeTimer = 0.28;
        this.dodgeCooldown = 0.58;
        this.spawnFootstepDust(this.group.position.x, this.group.position.z, 2.0);
        window.SoundManager.playTone(480, 'sine', 0.14, 0.28, 760);
        return true;
    }

    triggerCollectAnim() {
        this.collectTimer = 0.45;
    }

    takeDamage(amount, sourceName = "Inimigo") {
        if (this.isDead || this.isVictory || this.dodgeTimer > 0 || this.hurtTimer > 0.2) return;
        this.hp = Math.max(0, this.hp - amount);
        this.hurtTimer = 0.45;
        window.SoundManager.playPlayerDamage();
        if (this.hp <= 0) {
            this.die(`Derrotada por ${sourceName}`);
        }
    }

    die(reason) {
        if (this.isDead) return;
        this.isDead = true;
        this.deathReason = reason || "Sucumbiu aos perigos do castelo";
        this.expression = "Desmaiada";
    }

    // Lively Idle Animation for Main Menu & Intro
    updateMenuIdle(dt) {
        this.animTime += dt;

        // Procedural breathing
        const breathe = Math.sin(this.animTime * 2.4) * 0.022;
        if (this.visualPivot) {
            this.visualPivot.position.y = breathe;
            this.visualPivot.rotation.z = Math.sin(this.animTime * 1.4) * 0.025;
        }

        // Gentle head sway
        if (this.parts.head) {
            this.parts.head.rotation.z = Math.sin(this.animTime * 1.6) * 0.05;
            this.parts.head.rotation.x = Math.sin(this.animTime * 1.1) * 0.03;
        }

        // Pigtails fluttering in castle draft
        if (this.parts.tailL && this.parts.tailR) {
            const wind = Math.sin(this.animTime * 2.8) * 0.08;
            this.parts.tailL.rotation.z = wind;
            this.parts.tailR.rotation.z = -wind;
        }

        // Playful ahoge hair bob
        if (this.parts.ahoge) {
            this.parts.ahoge.rotation.z = Math.sin(this.animTime * 3.5) * 0.12;
        }

        // Natural blinking
        this.updateBlinking(dt);

        // Gentle lantern light flicker
        if (this.lantern) {
            this.lantern.intensity = 1.15 + Math.sin(this.animTime * 11) * 0.06;
        }
    }

    updateBlinking(dt) {
        this.blinkTimer -= dt;
        if (this.blinkTimer <= 0) {
            this.blinkDuration = 0.13;
            this.blinkTimer = 2.8 + Math.random() * 2.4;
        }

        let eyeScaleY = 1.0;
        if (this.blinkDuration > 0) {
            this.blinkDuration -= dt;
            // Smooth blink curve
            eyeScaleY = Math.max(0.06, Math.abs(Math.sin((this.blinkDuration / 0.13) * Math.PI - (Math.PI / 2))));
        }

        // Squint when hurt
        if (this.hurtTimer > 0) eyeScaleY = 0.18;

        const eyeNodes = [
            this.parts.eyeIrisL, this.parts.eyeIrisR,
            this.parts.eyePupilL, this.parts.eyePupilR,
            this.parts.eyeWhiteL, this.parts.eyeWhiteR
        ];
        for (const node of eyeNodes) {
            if (node) node.scale.y = eyeScaleY;
        }

        if (this.parts.eyelashL && this.parts.eyelashR) {
            if (this.baseLashLY === undefined) {
                this.baseLashLY = this.parts.eyelashL.position.y;
                this.baseLashRY = this.parts.eyelashR.position.y;
            }
            const lashDrop = (1.0 - eyeScaleY) * -0.045;
            this.parts.eyelashL.position.y = this.baseLashLY + lashDrop;
            this.parts.eyelashR.position.y = this.baseLashRY + lashDrop;
        }
    }

    update(dt, input, cameraYaw, checkCollisionFn, nearEnemy) {
        this.animTime += dt;

        if (this.isDead) {
            this.visualPivot.rotation.x = THREE.MathUtils.lerp(this.visualPivot.rotation.x, -Math.PI / 2.2, dt * 6);
            this.visualPivot.position.y = THREE.MathUtils.lerp(this.visualPivot.position.y, 0.22, dt * 6);
            this.updateFootstepDust(dt);
            return;
        }

        if (this.isVictory) {
            // Cute Victory Jump, Spin & Cheerful Arms
            this.visualPivot.position.y = Math.abs(Math.sin(this.animTime * 8)) * 0.38;
            this.group.rotation.y += dt * 4.5;
            if (this.parts.armL) this.parts.armL.rotation.x = -2.5;
            if (this.parts.armR) this.parts.armR.rotation.x = -2.5;
            this.expression = "Radiante!";
            this.updateBlinking(dt);
            this.updateFootstepDust(dt);
            return;
        }

        // Timers
        if (this.attackTimer > 0) {
            this.attackTimer -= dt;
            const progress = this.attackTimer / 0.28;
            this.slashMat.opacity = Math.max(0, progress * 0.95);
            this.slashOuterMat.opacity = Math.max(0, progress * 0.75);
            this.slashGroup.rotation.y += dt * 16;
        } else {
            this.slashMat.opacity = 0;
            this.slashOuterMat.opacity = 0;
        }

        if (this.attackCooldown > 0) this.attackCooldown -= dt;
        if (this.comboWindowTimer > 0) this.comboWindowTimer -= dt;
        if (this.dodgeTimer > 0) this.dodgeTimer -= dt;
        if (this.dodgeCooldown > 0) this.dodgeCooldown -= dt;
        if (this.hurtTimer > 0) this.hurtTimer -= dt;
        if (this.collectTimer > 0) this.collectTimer -= dt;

        // Lantern Dynamic Warm Candle Flicker
        if (this.lantern) {
            this.lantern.intensity = 1.15 + Math.sin(this.animTime * 14) * 0.08 + Math.cos(this.animTime * 9) * 0.05;
        }

        // ====================================================================
        // DISEASE & CONTAMINATION STATE MACHINE
        // ====================================================================
        let speedMultiplier = 1.0;
        if (this.contamination < 30) {
            this.diseaseState = 'SAUDÁVEL';
            this.sporeGroup.visible = false;
            if (this.contamination > 0 && this.contamination < 15) {
                this.contamination = Math.max(0, this.contamination - dt * 0.8);
            }
        } else if (this.contamination < 70) {
            this.diseaseState = 'CONTAMINADA';
            speedMultiplier = 0.78;
            this.sporeGroup.visible = true;
            this.hp = Math.max(0, this.hp - dt * 0.9);
        } else {
            this.diseaseState = 'GRAVEMENTE DOENTE';
            speedMultiplier = 0.56;
            this.sporeGroup.visible = true;
            this.hp = Math.max(0, this.hp - dt * 3.2);
        }

        if (this.hp <= 0 && !this.isDead) {
            this.die("Sucumbiu à Contaminação Fúngica");
            return;
        }

        // Animate Spore Wisps around Player when Contaminated
        if (this.sporeGroup.visible) {
            this.sporeGroup.children.forEach((sp, i) => {
                const a = this.animTime * 2.8 + i * (Math.PI / 5);
                const r = 0.42 + Math.sin(this.animTime * 3 + i) * 0.12;
                sp.position.set(
                    Math.cos(a) * r,
                    0.35 + ((this.animTime * 0.7 + i * 0.14) % 1.25),
                    Math.sin(a) * r
                );
            });
        }

        if (this.inSlowWeb) {
            speedMultiplier *= 0.48;
        }

        // ====================================================================
        // MOVEMENT & SMOOTH ACCELERATION / DECELERATION
        // ====================================================================
        let moveX = 0;
        let moveZ = 0;
        if (input.keys['KeyW'] || input.keys['ArrowUp']) moveZ -= 1;
        if (input.keys['KeyS'] || input.keys['ArrowDown']) moveZ += 1;
        if (input.keys['KeyA'] || input.keys['ArrowLeft']) moveX -= 1;
        if (input.keys['KeyD'] || input.keys['ArrowRight']) moveX += 1;

        const isMoving = (moveX !== 0 || moveZ !== 0);
        const wantsSprint = (input.keys['ShiftLeft'] || input.keys['ShiftRight']) && isMoving && this.energy > 5;

        let baseSpeed = 4.8;
        if (wantsSprint) {
            baseSpeed = 7.6;
            this.energy = Math.max(0, this.energy - dt * 22);
        } else {
            this.energy = Math.min(this.maxEnergy, this.energy + dt * 16);
        }

        if (this.dodgeTimer > 0) {
            baseSpeed = 12.0;
        }

        const finalSpeed = baseSpeed * speedMultiplier;

        let targetVx = 0;
        let targetVz = 0;
        if (isMoving) {
            const len = Math.hypot(moveX, moveZ);
            moveX /= len;
            moveZ /= len;
            const sinY = Math.sin(cameraYaw);
            const cosY = Math.cos(cameraYaw);
            targetVx = (moveX * cosY + moveZ * sinY) * finalSpeed;
            targetVz = (-moveX * sinY + moveZ * cosY) * finalSpeed;
            this.facingAngle = Math.atan2(targetVx, targetVz);
        } else if (this.dodgeTimer > 0) {
            targetVx = Math.sin(this.facingAngle) * finalSpeed;
            targetVz = Math.cos(this.facingAngle) * finalSpeed;
        }

        // Smooth acceleration & deceleration
        const accel = isMoving ? 15.0 : 12.0;
        this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, targetVx, Math.min(1, dt * accel));
        this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, targetVz, Math.min(1, dt * accel));

        // Castle Wall Sliding Collision
        const nextX = this.group.position.x + this.velocity.x * dt;
        if (!checkCollisionFn(nextX, this.group.position.z, this.radius)) {
            this.group.position.x = nextX;
        } else {
            this.velocity.x = 0;
        }

        const nextZ = this.group.position.z + this.velocity.z * dt;
        if (!checkCollisionFn(this.group.position.x, nextZ, this.radius)) {
            this.group.position.z = nextZ;
        } else {
            this.velocity.z = 0;
        }

        // Smooth Character Facing Rotation with Angular Velocity Tracking
        let angleDiff = this.facingAngle - this.group.rotation.y;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        this.turnAngularVel = angleDiff * Math.min(1, dt * 15);
        this.group.rotation.y += this.turnAngularVel;

        // Ground Contact Shadow Follow
        if (this.groundShadow) {
            const heightFactor = Math.max(0.4, 1.0 - this.visualPivot.position.y * 1.2);
            this.groundShadow.scale.setScalar(heightFactor);
            this.groundShadow.material.opacity = 0.85 * heightFactor;
        }

        // ====================================================================
        // PROCEDURAL ANIMATIONS & DYNAMICS
        // ====================================================================
        const speedMag = Math.hypot(this.velocity.x, this.velocity.z);

        if (speedMag > 0.4) {
            window.SoundManager.playStep(dt, wantsSprint);
            if (wantsSprint && Math.random() < 0.35) {
                this.spawnFootstepDust(this.group.position.x, this.group.position.z, 0.8);
            }
        }
        this.updateFootstepDust(dt);

        const cycleRate = wantsSprint ? 15.5 : 10.5;
        const swingAmp = Math.min(1.0, speedMag / 4.6);

        // Natural Eye Blinking
        this.updateBlinking(dt);

        // Leg Swing
        if (this.parts.legL && this.parts.legR) {
            this.parts.legL.rotation.x = Math.sin(this.animTime * cycleRate) * 0.70 * swingAmp;
            this.parts.legR.rotation.x = -Math.sin(this.animTime * cycleRate) * 0.70 * swingAmp;
        }

        // Body Cute Bounce, Idle Breathing & Dodge Spin
        const bounce = speedMag > 0.3
            ? Math.abs(Math.sin(this.animTime * cycleRate)) * 0.09 * swingAmp
            : Math.sin(this.animTime * 2.5) * 0.025;

        // Acrobatic 360 Dodge Spin
        let dodgeSpinY = 0;
        let dodgeJump = 0;
        if (this.dodgeTimer > 0) {
            const dp = 1.0 - (this.dodgeTimer / 0.28);
            dodgeJump = Math.sin(dp * Math.PI) * 0.32;
            dodgeSpinY = dp * Math.PI * 2;
        }
        this.visualPivot.position.y = bounce + dodgeJump;
        this.visualPivot.rotation.y = dodgeSpinY;
        // Cute chibi walk waddle + forward lean (brings static meshes like girl_anime.glb to life!)
        const walkWaddle = speedMag > 0.3 ? Math.sin(this.animTime * cycleRate) * 0.06 * swingAmp : 0;
        const forwardLean = (speedMag > 0.5 && wantsSprint) ? 0.14 : (speedMag > 0.3 ? 0.05 : 0.0);
        const turnBank = -this.turnAngularVel * 0.45;
        this.visualPivot.rotation.x = THREE.MathUtils.lerp(this.visualPivot.rotation.x, forwardLean, dt * 10);
        this.visualPivot.rotation.z = THREE.MathUtils.lerp(this.visualPivot.rotation.z, turnBank + walkWaddle, dt * 14);

        // Animate external kitchen dagger during idle, run & 3-hit slash combo
        if (this.externalKnifePivot) {
            if (this.attackTimer > 0) {
                const p = 1.0 - (this.attackTimer / 0.28);
                this.externalKnifePivot.rotation.x = -0.8 + Math.sin(p * Math.PI) * 1.8;
                this.externalKnifePivot.rotation.y = -1.1 + p * 2.2;
                this.externalKnifePivot.position.set(-0.22 + p * 0.25, 0.62, 0.26);
            } else {
                this.externalKnifePivot.position.set(-0.35, 0.55 + Math.sin(this.animTime * cycleRate) * 0.03 * swingAmp, 0.06);
                this.externalKnifePivot.rotation.set(0.15 + Math.sin(this.animTime * cycleRate) * 0.22 * swingAmp, 0, 0);
            }
        }

        // Secondary Physics on Twin Pigtails (Inertial Swing + Draft)
        if (this.parts.tailL && this.parts.tailR) {
            const baseSwing = Math.sin(this.animTime * (speedMag > 0.3 ? cycleRate : 3.0)) * (0.09 + swingAmp * 0.18);
            const inertiaLag = -this.turnAngularVel * 1.8;
            this.tailSpringL = THREE.MathUtils.lerp(this.tailSpringL, baseSwing + inertiaLag, dt * 14);
            this.tailSpringR = THREE.MathUtils.lerp(this.tailSpringR, -baseSwing + inertiaLag, dt * 14);
            this.parts.tailL.rotation.z = this.tailSpringL;
            this.parts.tailR.rotation.z = this.tailSpringR;
        }

        // Playful Ahoge Antenna Wiggle
        if (this.parts.ahoge) {
            const ahogeWave = Math.sin(this.animTime * (speedMag > 0.5 ? 20 : 4.0)) * (0.08 + swingAmp * 0.16);
            this.ahogeSpring = THREE.MathUtils.lerp(this.ahogeSpring, ahogeWave - this.turnAngularVel * 0.8, dt * 16);
            this.parts.ahoge.rotation.z = this.ahogeSpring;
        }

        // Skirt & Back Bow Dynamic Sway
        if (this.parts.backBowTailL && this.parts.backBowTailR) {
            const bowSway = Math.sin(this.animTime * cycleRate) * 0.12 * swingAmp;
            this.parts.backBowTailL.rotation.x = -0.2 + bowSway;
            this.parts.backBowTailR.rotation.x = -0.2 - bowSway;
        }

        // Red Braided Cord Tails Flutter (Ayaka photo feature)
        if (this.parts.redCordTailL && this.parts.redCordTailR) {
            const cordFlutter = Math.sin(this.animTime * (cycleRate * 1.2)) * (0.10 + swingAmp * 0.18);
            this.parts.redCordTailL.rotation.x = 0.2 + cordFlutter;
            this.parts.redCordTailR.rotation.x = 0.2 - cordFlutter;
            this.parts.redCordTailL.rotation.z = -this.turnAngularVel * 1.2;
            this.parts.redCordTailR.rotation.z = -this.turnAngularVel * 1.2;
        }

        // Left Arm Natural Swing & Cooking Collect Pose
        if (this.parts.armL) {
            if (this.collectTimer > 0) {
                this.parts.armL.rotation.x = -1.25;
            } else {
                this.parts.armL.rotation.x = -Math.sin(this.animTime * cycleRate) * 0.52 * swingAmp;
            }
        }

        // Right Arm + Kitchen Knife 3-Hit Combo Animation
        if (this.parts.armR) {
            if (this.attackTimer > 0) {
                const p = 1.0 - (this.attackTimer / 0.28);
                if (this.comboIndex === 0) {
                    // Strike 1: Crisp horizontal slash (right to left)
                    this.parts.armR.rotation.x = -1.35 + Math.sin(p * Math.PI) * 0.85;
                    this.parts.armR.rotation.z = -0.95 + p * 2.0;
                } else if (this.comboIndex === 1) {
                    // Strike 2: Upward diagonal slash
                    this.parts.armR.rotation.x = -0.6 - Math.sin(p * Math.PI) * 1.3;
                    this.parts.armR.rotation.z = 0.8 - p * 1.8;
                } else {
                    // Strike 3: Heavy whirlwind chef strike
                    this.parts.armR.rotation.x = -1.5 + Math.sin(p * Math.PI) * 1.1;
                    this.parts.armR.rotation.z = -1.2 + p * 2.4;
                }
            } else if (this.collectTimer > 0) {
                this.parts.armR.rotation.x = -1.15;
                this.parts.armR.rotation.z = 0;
            } else {
                // Natural walking arm swing while holding chef knife safely upward
                this.parts.armR.rotation.x = -0.28 + Math.sin(this.animTime * cycleRate) * 0.42 * swingAmp;
                this.parts.armR.rotation.z = 0;
            }
        }

        // Head Tilt & Rich Facial Expressions
        if (this.parts.head) {
            if (this.hurtTimer > 0) {
                this.parts.head.rotation.z = Math.sin(this.animTime * 45) * 0.24;
                this.expression = "Dor!";
            } else if (nearEnemy) {
                this.parts.head.rotation.z = Math.sin(this.animTime * 28) * 0.08;
                this.expression = this.attackTimer > 0 ? "Golpe Feroz!" : "Assustada!";
            } else if (this.diseaseState !== 'SAUDÁVEL') {
                this.parts.head.rotation.x = 0.16;
                this.expression = this.diseaseState === 'CONTAMINADA' ? "Tonta / Infectada" : "Gravemente Doente!";
            } else if (this.collectTimer > 0) {
                this.parts.head.rotation.x = -0.16;
                this.expression = "Achou Ingrediente!";
            } else {
                this.parts.head.rotation.z = Math.sin(this.animTime * 2.0) * 0.04;
                this.parts.head.rotation.x = 0;
                this.expression = this.attackTimer > 0 ? "Cortando!" : (wantsSprint ? "Correndo!" : "Determinada");
            }
        }
    }
}

window.PlayerController = PlayerController;
