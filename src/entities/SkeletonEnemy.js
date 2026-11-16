// ============================================================================
// CASTLE KITCHEN: THE LAST RECIPE — SKELETON AI & BONE DISMANTLING SYSTEM
// ============================================================================
class SkeletonEnemy {
    constructor(scene, x, z, behavior = 'PATROL', levelScale = 1) {
        this.scene = scene;
        this.behavior = behavior; // 'IDLE_AMBUSH' | 'PATROL' | 'GUARDIAN'
        this.spawnPos = new THREE.Vector3(x, 0, z);

        this.group = new THREE.Group();
        this.group.position.set(x, 0, z);
        this.scene.add(this.group);

        this.model = window.Assets.cloneModel('skeleton');
        this.group.add(this.model);

        this.parts = {
            spine: this.model.getObjectByName('SkelSpine') || this.model,
            skull: this.model.getObjectByName('SkelSkull'),
            armL: this.model.getObjectByName('SkelArmL'),
            armR: this.model.getObjectByName('SkelArmR'),
            legL: this.model.getObjectByName('SkelLegL'),
            legR: this.model.getObjectByName('SkelLegR')
        };

        // Stats scaled slightly by level
        this.maxHp = 50 + (levelScale - 1) * 20;
        this.hp = this.maxHp;
        this.damage = 16 + (levelScale - 1) * 4;
        this.moveSpeed = behavior === 'GUARDIAN' ? 3.2 : 2.75;
        this.detectRange = behavior === 'IDLE_AMBUSH' ? 5.2 : 7.0;
        this.attackRange = 1.38;

        // Floating HP bar above Skeleton
        const barBgGeo = new THREE.PlaneGeometry(0.85, 0.11);
        const barBgMat = new THREE.MeshBasicMaterial({ color: 0x1a0a10, side: THREE.DoubleSide });
        this.hpBarBg = new THREE.Mesh(barBgGeo, barBgMat);
        this.hpBarBg.position.set(0, 1.65, 0);
        this.group.add(this.hpBarBg);

        const barFgGeo = new THREE.PlaneGeometry(0.81, 0.075);
        const barFgMat = new THREE.MeshBasicMaterial({ color: 0xff3344, side: THREE.DoubleSide });
        this.hpBarFg = new THREE.Mesh(barFgGeo, barFgMat);
        this.hpBarFg.position.set(0, 1.65, 0.01);
        this.group.add(this.hpBarFg);

        // Patrol state
        this.patrolAngle = Math.random() * Math.PI * 2;
        this.patrolTimer = 2.0 + Math.random() * 2.0;
        this.state = behavior === 'IDLE_AMBUSH' ? 'DORMANT' : 'PATROL';

        this.animTime = Math.random() * 10;
        this.attackCooldown = 0;
        this.attackSwingTimer = 0;
        this.hurtFlashTimer = 0;
        this.isDead = false;
        this.dismantlePieces = [];
        this.deathTimer = 0;
    }

    takeDamage(amount, knockbackDir) {
        if (this.isDead) return false;
        this.hp = Math.max(0, this.hp - amount);
        this.hurtFlashTimer = 0.22;
        this.state = 'CHASE';
        window.SoundManager.playHitEnemy();

        // Update HP bar scale
        const ratio = Math.max(0.001, this.hp / this.maxHp);
        this.hpBarFg.scale.x = ratio;

        if (knockbackDir) {
            this.group.position.x += knockbackDir.x * 0.35;
            this.group.position.z += knockbackDir.z * 0.35;
        }

        if (this.hp <= 0) {
            this.triggerBoneDismantle();
            return true;
        }
        return false;
    }

    triggerBoneDismantle() {
        this.isDead = true;
        this.hpBarBg.visible = false;
        this.hpBarFg.visible = false;
        window.SoundManager.playBonesCollapse();

        // Detach major bone segments and give them scatter velocities & gravity
        const pieceNames = ['SkelSkull', 'SkelArmL', 'SkelArmR', 'SkelLegL', 'SkelLegR', 'SkelSpine'];
        pieceNames.forEach((name, idx) => {
            const obj = this.model.getObjectByName(name);
            if (obj) {
                const worldPos = new THREE.Vector3();
                obj.getWorldPosition(worldPos);
                this.group.attach(obj);
                obj.position.copy(worldPos).sub(this.group.position);
                const angle = (idx / pieceNames.length) * Math.PI * 2 + Math.random() * 0.5;
                this.dismantlePieces.push({
                    mesh: obj,
                    vel: new THREE.Vector3(
                        Math.cos(angle) * (1.5 + Math.random() * 1.6),
                        2.2 + Math.random() * 1.8,
                        Math.sin(angle) * (1.5 + Math.random() * 1.6)
                    ),
                    rotVel: new THREE.Vector3(
                        (Math.random() - 0.5) * 10,
                        (Math.random() - 0.5) * 10,
                        (Math.random() - 0.5) * 10
                    )
                });
            }
        });
    }

    update(dt, player, camera, checkCollisionFn) {
        this.animTime += dt;

        // Billboard HP bar towards camera
        if (camera && !this.isDead) {
            this.hpBarBg.lookAt(camera.position);
            this.hpBarFg.lookAt(camera.position);
        }

        if (this.isDead) {
            this.deathTimer += dt;
            // Animate bone dismantling falling to the castle stone floor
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
            this.model.position.y = Math.sin(this.animTime * 40) * 0.06;
        } else {
            this.model.position.y = 0;
        }

        const dx = player.group.position.x - this.group.position.x;
        const dz = player.group.position.z - this.group.position.z;
        const distToPlayer = Math.hypot(dx, dz);

        // State transitions
        if (distToPlayer <= this.detectRange && !player.isDead) {
            this.state = 'CHASE';
        } else if (this.state === 'CHASE' && distToPlayer > this.detectRange * 1.45) {
            this.state = this.behavior === 'IDLE_AMBUSH' ? 'DORMANT' : 'PATROL';
        }

        let moveDirX = 0;
        let moveDirZ = 0;
        let currentSpeed = 0;

        if (this.state === 'DORMANT') {
            // Slumped waiting for player proximity
            if (this.parts.skull) {
                this.parts.skull.rotation.x = 0.35;
            }
        } else if (this.state === 'PATROL') {
            this.patrolTimer -= dt;
            if (this.patrolTimer <= 0) {
                this.patrolAngle += Math.PI * (0.5 + Math.random());
                this.patrolTimer = 2.0 + Math.random() * 2.5;
            }
            moveDirX = Math.sin(this.patrolAngle);
            moveDirZ = Math.cos(this.patrolAngle);
            currentSpeed = this.moveSpeed * 0.55;
        } else if (this.state === 'CHASE') {
            if (this.parts.skull) this.parts.skull.rotation.x = 0;
            if (distToPlayer > this.attackRange * 0.85) {
                moveDirX = dx / (distToPlayer || 1);
                moveDirZ = dz / (distToPlayer || 1);
                currentSpeed = this.moveSpeed;
            } else {
                // In attack range!
                const faceAngle = Math.atan2(dx, dz);
                this.group.rotation.y = faceAngle;
                if (this.attackCooldown <= 0) {
                    this.attackCooldown = 1.35;
                    this.attackSwingTimer = 0.35;
                    setTimeout(() => {
                        if (!this.isDead && !player.isDead) {
                            const dNow = Math.hypot(
                                player.group.position.x - this.group.position.x,
                                player.group.position.z - this.group.position.z
                            );
                            if (dNow <= this.attackRange * 1.25) {
                                player.takeDamage(this.damage, "Guarda Esqueleto");
                            }
                        }
                    }, 160);
                }
            }
        }

        // Apply movement & wall collision
        if (currentSpeed > 0) {
            const nx = this.group.position.x + moveDirX * currentSpeed * dt;
            const nz = this.group.position.z + moveDirZ * currentSpeed * dt;
            let blocked = false;
            if (!checkCollisionFn(nx, this.group.position.z, 0.38)) {
                this.group.position.x = nx;
            } else {
                blocked = true;
            }
            if (!checkCollisionFn(this.group.position.x, nz, 0.38)) {
                this.group.position.z = nz;
            } else {
                blocked = true;
            }
            if (blocked && this.state === 'PATROL') {
                this.patrolAngle += Math.PI * 0.75;
            }
            const targetAngle = Math.atan2(moveDirX, moveDirZ);
            this.group.rotation.y = targetAngle;
        }

        // Skeleton walk & attack animations
        const isWalking = currentSpeed > 0.1;
        if (this.parts.legL && this.parts.legR) {
            const swing = isWalking ? Math.sin(this.animTime * 9) * 0.55 : 0;
            this.parts.legL.rotation.x = swing;
            this.parts.legR.rotation.x = -swing;
        }
        if (this.parts.armR) {
            if (this.attackSwingTimer > 0) {
                const p = 1.0 - (this.attackSwingTimer / 0.35);
                this.parts.armR.rotation.x = -1.6 + Math.sin(p * Math.PI) * 2.2;
            } else {
                this.parts.armR.rotation.x = isWalking ? -0.4 + Math.sin(this.animTime * 9) * 0.35 : -0.2;
            }
        }
    }

    destroy() {
        this.scene.remove(this.group);
    }
}

window.SkeletonEnemy = SkeletonEnemy;
