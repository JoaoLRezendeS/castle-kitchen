// ============================================================================
// CASTLE KITCHEN: THE LAST RECIPE — CRAWLING MUMMY ENEMY (SKELETON STYLE)
// ============================================================================
class MummyEnemy {
    constructor(scene, x, z, levelScale = 1) {
        this.scene = scene;
        this.spawnPos = new THREE.Vector3(x, 0, z);
        this.enemyType = 'MUMMY';

        this.group = new THREE.Group();
        this.group.position.set(x, 0, z);
        this.scene.add(this.group);

        this.model = new THREE.Group();
        this.group.add(this.model);

        this.parts = this.buildLowPolyMummy();

        // Stats: slightly tougher than basic skeletons, crawls steadily
        this.maxHp = 60 + (levelScale - 1) * 20;
        this.hp = this.maxHp;
        this.damage = 14 + (levelScale - 1) * 4;
        this.moveSpeed = 2.15;
        this.detectRange = 6.8;
        this.attackRange = 1.32;

        // Floating HP bar above Crawling Mummy
        const barBgGeo = new THREE.PlaneGeometry(0.85, 0.11);
        const barBgMat = new THREE.MeshBasicMaterial({ color: 0x26160c, side: THREE.DoubleSide });
        this.hpBarBg = new THREE.Mesh(barBgGeo, barBgMat);
        this.hpBarBg.position.set(0, 1.05, 0);
        this.group.add(this.hpBarBg);

        const barFgGeo = new THREE.PlaneGeometry(0.81, 0.075);
        const barFgMat = new THREE.MeshBasicMaterial({ color: 0xd97724, side: THREE.DoubleSide });
        this.hpBarFg = new THREE.Mesh(barFgGeo, barFgMat);
        this.hpBarFg.position.set(0, 1.05, 0.01);
        this.group.add(this.hpBarFg);

        this.patrolAngle = Math.random() * Math.PI * 2;
        this.patrolTimer = 2.0 + Math.random() * 2.0;
        this.state = 'PATROL';

        this.animTime = Math.random() * 10;
        this.attackCooldown = 0;
        this.attackSwingTimer = 0;
        this.hurtFlashTimer = 0;
        this.isDead = false;
        this.dismantlePieces = [];
        this.deathTimer = 0;
    }

    buildLowPolyMummy() {
        const wrapLight = new THREE.MeshStandardMaterial({
            color: 0xd9c6a3,
            roughness: 0.88,
            metalness: 0.02,
            flatShading: true
        });
        const wrapAged = new THREE.MeshStandardMaterial({
            color: 0xa88f68,
            roughness: 0.92,
            metalness: 0.02,
            flatShading: true
        });
        const darkVoid = new THREE.MeshStandardMaterial({
            color: 0x241710,
            roughness: 0.9,
            flatShading: true
        });
        const eyeGlow = new THREE.MeshStandardMaterial({
            color: 0xffb833,
            emissive: 0xff8800,
            emissiveIntensity: 1.4,
            roughness: 0.2
        });

        const addMesh = (geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0]) => {
            const m = new THREE.Mesh(geo, mat);
            m.position.set(pos[0], pos[1], pos[2]);
            m.rotation.set(rot[0], rot[1], rot[2]);
            m.castShadow = true;
            m.receiveShadow = true;
            parent.add(m);
            return m;
        };

        // Torso pitched forward near the ground (crawling posture)
        const torsoPivot = new THREE.Group();
        torsoPivot.position.set(0, 0.30, 0.08);
        this.model.add(torsoPivot);

        addMesh(new THREE.BoxGeometry(0.42, 0.28, 0.56), wrapLight, torsoPivot, [0, 0, -0.05]);
        // Ribbing / bandage strips across torso
        addMesh(new THREE.BoxGeometry(0.45, 0.08, 0.14), wrapAged, torsoPivot, [0, 0.05, 0.10], [0, 0, 0.12]);
        addMesh(new THREE.BoxGeometry(0.45, 0.08, 0.14), wrapAged, torsoPivot, [0, 0.03, -0.14], [0, 0, -0.12]);

        // Head raised forward
        const headPivot = new THREE.Group();
        headPivot.position.set(0, 0.14, 0.30);
        torsoPivot.add(headPivot);

        addMesh(new THREE.BoxGeometry(0.32, 0.30, 0.30), wrapLight, headPivot, [0, 0.12, 0.06]);
        // Crossed head bandage
        addMesh(new THREE.BoxGeometry(0.34, 0.09, 0.32), wrapAged, headPivot, [0, 0.19, 0.06], [0.1, 0, -0.15]);
        // Recessed eye socket band + glowing eyes
        addMesh(new THREE.BoxGeometry(0.24, 0.07, 0.04), darkVoid, headPivot, [0, 0.12, 0.20]);
        addMesh(new THREE.BoxGeometry(0.055, 0.045, 0.04), eyeGlow, headPivot, [-0.065, 0.12, 0.215]);
        addMesh(new THREE.BoxGeometry(0.055, 0.045, 0.04), eyeGlow, headPivot, [0.065, 0.12, 0.215]);

        // Outstretched Crawling Arms
        const armL = new THREE.Group();
        armL.position.set(-0.26, 0.02, 0.18);
        torsoPivot.add(armL);
        addMesh(new THREE.BoxGeometry(0.13, 0.12, 0.44), wrapLight, armL, [0, -0.04, 0.20]);
        addMesh(new THREE.BoxGeometry(0.14, 0.08, 0.14), wrapAged, armL, [0, -0.08, 0.42]);

        const armR = new THREE.Group();
        armR.position.set(0.26, 0.02, 0.18);
        torsoPivot.add(armR);
        addMesh(new THREE.BoxGeometry(0.13, 0.12, 0.44), wrapLight, armR, [0, -0.04, 0.20]);
        addMesh(new THREE.BoxGeometry(0.14, 0.08, 0.14), wrapAged, armR, [0, -0.08, 0.42]);

        // Trailing Wrapped Lower Body / Dragging Legs
        const tailLower = new THREE.Group();
        tailLower.position.set(0, -0.04, -0.32);
        torsoPivot.add(tailLower);
        addMesh(new THREE.BoxGeometry(0.30, 0.18, 0.42), wrapAged, tailLower, [0, -0.04, -0.18]);
        addMesh(new THREE.BoxGeometry(0.11, 0.10, 0.26), wrapLight, tailLower, [-0.09, -0.07, -0.44]);
        addMesh(new THREE.BoxGeometry(0.11, 0.10, 0.26), wrapLight, tailLower, [0.09, -0.07, -0.42]);

        return { torso: torsoPivot, head: headPivot, armL, armR, tailLower };
    }

    takeDamage(amount, knockbackDir) {
        if (this.isDead) return false;
        this.hp = Math.max(0, this.hp - amount);
        this.hurtFlashTimer = 0.22;
        this.state = 'CHASE';
        window.SoundManager.playHitEnemy();

        const ratio = Math.max(0.001, this.hp / this.maxHp);
        this.hpBarFg.scale.x = ratio;

        if (knockbackDir) {
            this.group.position.x += knockbackDir.x * 0.28;
            this.group.position.z += knockbackDir.z * 0.28;
        }

        if (this.hp <= 0) {
            this.triggerUnravel();
            return true;
        }
        return false;
    }

    triggerUnravel() {
        this.isDead = true;
        this.hpBarBg.visible = false;
        this.hpBarFg.visible = false;
        window.SoundManager.playBonesCollapse();

        const pieces = [this.parts.head, this.parts.armL, this.parts.armR, this.parts.tailLower, this.parts.torso];
        pieces.forEach((obj, idx) => {
            if (!obj) return;
            const worldPos = new THREE.Vector3();
            obj.getWorldPosition(worldPos);
            this.group.attach(obj);
            obj.position.copy(worldPos).sub(this.group.position);
            const angle = (idx / pieces.length) * Math.PI * 2 + Math.random() * 0.5;
            this.dismantlePieces.push({
                mesh: obj,
                vel: new THREE.Vector3(
                    Math.cos(angle) * (1.2 + Math.random() * 1.4),
                    1.8 + Math.random() * 1.4,
                    Math.sin(angle) * (1.2 + Math.random() * 1.4)
                ),
                rotVel: new THREE.Vector3(
                    (Math.random() - 0.5) * 9,
                    (Math.random() - 0.5) * 9,
                    (Math.random() - 0.5) * 9
                )
            });
        });
    }

    update(dt, player, camera, checkCollisionFn) {
        this.animTime += dt;

        if (camera && !this.isDead) {
            this.hpBarBg.lookAt(camera.position);
            this.hpBarFg.lookAt(camera.position);
        }

        if (this.isDead) {
            this.deathTimer += dt;
            for (const p of this.dismantlePieces) {
                if (p.mesh.position.y > 0.12) {
                    p.vel.y -= 9.8 * dt;
                    p.mesh.position.addScaledVector(p.vel, dt);
                    p.mesh.rotation.x += p.rotVel.x * dt;
                    p.mesh.rotation.y += p.rotVel.y * dt;
                    p.mesh.rotation.z += p.rotVel.z * dt;
                    if (p.mesh.position.y <= 0.12) {
                        p.mesh.position.y = 0.12;
                        p.vel.set(0, 0, 0);
                    }
                }
            }
            return;
        }

        if (this.attackCooldown > 0) this.attackCooldown -= dt;
        if (this.attackSwingTimer > 0) this.attackSwingTimer -= dt;
        if (this.hurtFlashTimer > 0) {
            this.hurtFlashTimer -= dt;
            this.model.position.y = Math.sin(this.animTime * 40) * 0.05;
        } else {
            this.model.position.y = 0;
        }

        const dx = player.group.position.x - this.group.position.x;
        const dz = player.group.position.z - this.group.position.z;
        const distToPlayer = Math.hypot(dx, dz);

        if (distToPlayer <= this.detectRange && !player.isDead) {
            this.state = 'CHASE';
        } else if (this.state === 'CHASE' && distToPlayer > this.detectRange * 1.45) {
            this.state = 'PATROL';
        }

        let moveDirX = 0;
        let moveDirZ = 0;
        let currentSpeed = 0;

        if (this.state === 'PATROL') {
            this.patrolTimer -= dt;
            if (this.patrolTimer <= 0) {
                this.patrolAngle += Math.PI * (0.5 + Math.random());
                this.patrolTimer = 2.0 + Math.random() * 2.5;
            }
            moveDirX = Math.sin(this.patrolAngle);
            moveDirZ = Math.cos(this.patrolAngle);
            currentSpeed = this.moveSpeed * 0.6;
        } else if (this.state === 'CHASE') {
            if (distToPlayer > this.attackRange * 0.85) {
                moveDirX = dx / (distToPlayer || 1);
                moveDirZ = dz / (distToPlayer || 1);
                currentSpeed = this.moveSpeed;
            } else {
                this.group.rotation.y = Math.atan2(dx, dz);
                if (this.attackCooldown <= 0) {
                    this.attackCooldown = 1.4;
                    this.attackSwingTimer = 0.36;
                    setTimeout(() => {
                        if (!this.isDead && !player.isDead) {
                            const dNow = Math.hypot(
                                player.group.position.x - this.group.position.x,
                                player.group.position.z - this.group.position.z
                            );
                            if (dNow <= this.attackRange * 1.25) {
                                player.takeDamage(this.damage, "Múmia Rastejante");
                            }
                        }
                    }, 160);
                }
            }
        }

        if (currentSpeed > 0) {
            const nx = this.group.position.x + moveDirX * currentSpeed * dt;
            const nz = this.group.position.z + moveDirZ * currentSpeed * dt;
            let blocked = false;
            if (!checkCollisionFn(nx, this.group.position.z, 0.36)) {
                this.group.position.x = nx;
            } else {
                blocked = true;
            }
            if (!checkCollisionFn(this.group.position.x, nz, 0.36)) {
                this.group.position.z = nz;
            } else {
                blocked = true;
            }
            if (blocked && this.state === 'PATROL') {
                this.patrolAngle += Math.PI * 0.75;
            }
            this.group.rotation.y = Math.atan2(moveDirX, moveDirZ);
        }

        // Crawling locomotion: alternating arm drag + torso side-slither
        const crawlFreq = currentSpeed > 0.1 ? 8.5 : 2.2;
        const crawlAmp = currentSpeed > 0.1 ? 0.55 : 0.12;
        if (this.parts.armL && this.parts.armR) {
            if (this.attackSwingTimer > 0) {
                const p = 1.0 - (this.attackSwingTimer / 0.36);
                const lunge = Math.sin(p * Math.PI) * 1.1;
                this.parts.armL.rotation.x = -lunge;
                this.parts.armR.rotation.x = -lunge;
            } else {
                this.parts.armL.rotation.x = Math.sin(this.animTime * crawlFreq) * crawlAmp;
                this.parts.armR.rotation.x = -Math.sin(this.animTime * crawlFreq) * crawlAmp;
            }
        }
        if (this.parts.torso) {
            this.parts.torso.rotation.z = Math.sin(this.animTime * crawlFreq) * (currentSpeed > 0.1 ? 0.12 : 0.03);
            this.parts.torso.position.y = 0.28 + Math.abs(Math.sin(this.animTime * crawlFreq)) * 0.04;
        }
        if (this.parts.tailLower) {
            this.parts.tailLower.rotation.y = -Math.sin(this.animTime * crawlFreq) * (currentSpeed > 0.1 ? 0.22 : 0.05);
        }
        if (this.parts.head) {
            this.parts.head.rotation.x = -0.15 + Math.sin(this.animTime * 3.0) * 0.08;
        }
    }

    destroy() {
        this.scene.remove(this.group);
    }
}

window.MummyEnemy = MummyEnemy;
