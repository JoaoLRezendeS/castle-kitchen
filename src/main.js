// ============================================================================
// CASTLE KITCHEN: THE LAST RECIPE — MAIN GAME ENGINE & UI MANAGER
// ============================================================================
class CastleKitchenGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 90);

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Lighting
        this.ambientLight = new THREE.AmbientLight(0x52456e, 0.95);
        this.scene.add(this.ambientLight);

        this.dirLight = new THREE.DirectionalLight(0xc8b8ff, 0.65);
        this.dirLight.position.set(18, 32, 16);
        this.dirLight.castShadow = true;
        this.dirLight.shadow.mapSize.width = 1024;
        this.dirLight.shadow.mapSize.height = 1024;
        this.scene.add(this.dirLight);

        // Input state
        this.input = {
            keys: {},
            mouseDown: false
        };

        // Third-Person Camera Orbit State
        this.cameraYaw = 0;
        this.cameraPitch = 0.52;
        this.cameraDist = 5.4;

        // Game progression state
        this.currentLevelIndex = 0;
        this.savedLevelIndex = parseInt(localStorage.getItem('castle_kitchen_save_level') || '0', 10);
        this.isPaused = true;
        this.inMenu = true;
        this.recipeBookModalOpen = false;

        // Current level recipe inventory
        this.collectedCounts = {};
        this.requiredCounts = {};
        this.allIngredientsCollected = false;

        this.clock = new THREE.Clock();
        this.totalTime = 0;
        this.fungusSoundTimer = 0;

        this.bindEvents();
    }

    async init() {
        const loadingBar = document.getElementById('loading-bar-fill');
        const loadingText = document.getElementById('loading-status');

        await window.Assets.loadAll((progress, name) => {
            if (loadingBar) loadingBar.style.width = `${Math.floor(progress * 100)}%`;
            if (loadingText) loadingText.textContent = `Carregando modelo 3D Blender: ${name}.glb (${Math.floor(progress * 100)}%)`;
        });

        this.castle = new window.CastleBuilder(this.scene);
        this.player = new window.PlayerController(this.scene);

        // Hide loading screen & enable menu buttons
        const loadingOverlay = document.getElementById('loading-overlay');
        if (loadingOverlay) loadingOverlay.style.display = 'none';

        // Update Continue button visibility
        const btnContinue = document.getElementById('btn-continue-game');
        if (btnContinue) {
            if (this.savedLevelIndex > 0 && this.savedLevelIndex < window.GAME_LEVELS.length) {
                btnContinue.style.display = 'inline-block';
                btnContinue.textContent = `📖 Continuar (Fase ${this.savedLevelIndex + 1})`;
            } else {
                btnContinue.style.display = 'none';
            }
        }

        // Load Level 1 in background for a rich live 3D Castle preview behind the Main Menu!
        this.loadStage(0, false);

        this.animate();
    }

    bindEvents() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        window.addEventListener('keydown', (e) => {
            this.input.keys[e.code] = true;

            if (e.code === 'Escape') {
                if (!this.inMenu && !this.player.isDead && !this.player.isVictory) {
                    this.togglePause();
                }
            } else if (e.code === 'Tab') {
                e.preventDefault();
                if (!this.inMenu && !this.isPaused) {
                    this.toggleRecipeModal();
                }
            } else if (e.code === 'KeyE') {
                if (!this.inMenu && !this.isPaused) {
                    this.tryInteractOrCollect();
                }
            } else if (e.code === 'Space') {
                if (!this.inMenu && !this.isPaused) {
                    this.player.triggerDodge();
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            this.input.keys[e.code] = false;
        });

        window.addEventListener('mousemove', (e) => {
            if (this.inMenu || this.isPaused) return;
            if (document.pointerLockElement === this.canvas || e.buttons === 2) {
                this.cameraYaw -= e.movementX * 0.0032;
                this.cameraPitch = Math.max(0.20, Math.min(1.05, this.cameraPitch + e.movementY * 0.0025));
            }
        });

        this.canvas.addEventListener('mousedown', (e) => {
            if (this.inMenu || this.isPaused) return;
            window.SoundManager.init();
            if (e.button === 0) {
                if (document.pointerLockElement !== this.canvas) {
                    this.canvas.requestPointerLock?.();
                }
                this.performKnifeAttack();
            }
        });

        // Menu UI Buttons
        document.getElementById('btn-new-game')?.addEventListener('click', () => {
            window.SoundManager.init();
            window.SoundManager.startAmbientMusic();
            this.startGameAtLevel(0);
        });

        document.getElementById('btn-continue-game')?.addEventListener('click', () => {
            window.SoundManager.init();
            window.SoundManager.startAmbientMusic();
            this.startGameAtLevel(this.savedLevelIndex);
        });

        document.getElementById('btn-settings')?.addEventListener('click', () => {
            const modal = document.getElementById('settings-modal');
            if (modal) modal.style.display = modal.style.display === 'flex' ? 'none' : 'flex';
        });

        document.getElementById('btn-close-settings')?.addEventListener('click', () => {
            document.getElementById('settings-modal').style.display = 'none';
        });

        document.getElementById('btn-quit-game')?.addEventListener('click', () => {
            this.showToast("Obrigado por jogar Castle Kitchen: The Last Recipe! 🔪🍲");
        });

        // Pause Menu Buttons
        document.getElementById('btn-resume')?.addEventListener('click', () => this.togglePause(false));
        document.getElementById('btn-restart-stage')?.addEventListener('click', () => {
            this.togglePause(false);
            this.startGameAtLevel(this.currentLevelIndex);
        });
        document.getElementById('btn-back-menu')?.addEventListener('click', () => {
            this.returnToMainMenu();
        });

        // Victory & Game Over Buttons
        document.getElementById('btn-next-stage')?.addEventListener('click', () => {
            const nextIdx = this.currentLevelIndex + 1;
            if (nextIdx < window.GAME_LEVELS.length) {
                this.startGameAtLevel(nextIdx);
            } else {
                this.startGameAtLevel(0);
            }
        });

        document.getElementById('btn-respawn-dead')?.addEventListener('click', () => {
            this.respawnAtStageStart();
        });

        document.getElementById('btn-retry-dead')?.addEventListener('click', () => {
            this.startGameAtLevel(this.currentLevelIndex);
        });

        document.getElementById('btn-dead-menu')?.addEventListener('click', () => {
            this.returnToMainMenu();
        });

        // Audio Settings Sliders
        document.getElementById('slider-sfx')?.addEventListener('input', (e) => {
            window.SoundManager.sfxVolume = parseFloat(e.target.value);
        });
        document.getElementById('slider-bgm')?.addEventListener('input', (e) => {
            window.SoundManager.bgmVolume = parseFloat(e.target.value);
        });
    }

    startGameAtLevel(levelIdx) {
        this.currentLevelIndex = levelIdx;
        this.inMenu = false;
        this.isPaused = false;

        document.getElementById('main-menu').style.display = 'none';
        document.getElementById('pause-menu').style.display = 'none';
        document.getElementById('victory-modal').style.display = 'none';
        document.getElementById('gameover-modal').style.display = 'none';
        document.getElementById('hud-overlay').style.display = 'block';

        this.loadStage(levelIdx, true);
        this.canvas.requestPointerLock?.();
    }

    returnToMainMenu() {
        document.exitPointerLock?.();
        this.inMenu = true;
        this.isPaused = true;
        document.getElementById('pause-menu').style.display = 'none';
        document.getElementById('victory-modal').style.display = 'none';
        document.getElementById('gameover-modal').style.display = 'none';
        document.getElementById('hud-overlay').style.display = 'none';
        document.getElementById('main-menu').style.display = 'flex';
    }

    togglePause(forceState) {
        this.isPaused = typeof forceState === 'boolean' ? forceState : !this.isPaused;
        const pauseEl = document.getElementById('pause-menu');
        if (this.isPaused) {
            document.exitPointerLock?.();
            pauseEl.style.display = 'flex';
        } else {
            pauseEl.style.display = 'none';
            this.canvas.requestPointerLock?.();
        }
    }

    toggleRecipeModal() {
        this.recipeBookModalOpen = !this.recipeBookModalOpen;
        const panel = document.getElementById('hud-recipe-card');
        if (panel) {
            panel.classList.toggle('expanded-recipe', this.recipeBookModalOpen);
        }
    }

    respawnAtStageStart() {
        this.inMenu = false;
        this.isPaused = false;
        this.gameOverShown = false;
        const goModal = document.getElementById('gameover-modal');
        if (goModal) goModal.style.display = 'none';
        const spawn = this.stageSpawnPoint || { x: 0, z: 0 };
        this.player.resetStats();
        this.player.setPosition(spawn.x, spawn.z);
        this.cameraYaw = 0;
        this.updateStatsHUD();
        this.showToast("✨ Você renasceu no início da fase!");
        this.canvas.requestPointerLock?.();
    }

    loadStage(levelIdx, showIntroBanner = true) {
        const cfg = window.GAME_LEVELS[levelIdx];
        this.currentConfig = cfg;
        this.gameOverShown = false;

        const spawn = this.castle.buildStage(cfg);
        this.stageSpawnPoint = { x: spawn.x, z: spawn.z };
        this.player.resetStats();
        this.player.setPosition(spawn.x, spawn.z);
        this.cameraYaw = 0;

        // Reset recipe counts
        this.requiredCounts = { ...cfg.requirements };
        this.collectedCounts = {};
        for (const k of Object.keys(this.requiredCounts)) {
            this.collectedCounts[k] = 0;
        }
        this.allIngredientsCollected = false;

        this.updateRecipeHUD();
        this.updateStatsHUD();

        if (showIntroBanner) {
            this.showBanner(cfg.title, `Receita: ${cfg.recipeName} — ${cfg.subtitle}`);
            this.showDialogue("🧙‍♀️ Morgana, a Bruxa do Caldeirão", cfg.npcDialogue);
        }
    }

    // ========================================================================
    // KNIFE COMBAT, WEB CUTTING & BARREL DESTRUCTION
    // ========================================================================
    performKnifeAttack() {
        if (!this.player.triggerAttack()) return;

        const px = this.player.group.position.x;
        const pz = this.player.group.position.z;
        const forwardX = Math.sin(this.player.group.rotation.y);
        const forwardZ = Math.cos(this.player.group.rotation.y);
        const reach = 2.75;

        // 1. Cut Spider Webs in reach
        let cutAnyWeb = false;
        for (const w of this.castle.webs) {
            if (!w.isCut) {
                const dx = w.x - px;
                const dz = w.z - pz;
                const dist = Math.hypot(dx, dz);
                if (dist <= reach + 0.65) {
                    w.isCut = true;
                    w.cutAnim = 1.0;
                    cutAnyWeb = true;
                }
            }
        }
        if (cutAnyWeb) {
            window.SoundManager.playWebCut();
            this.showToast("🕸️ Teia cortada com a faca de cozinha!");
        }

        // 2. Hit Skeleton Enemies in front / proximity
        for (const skel of this.castle.enemies) {
            if (!skel.isDead) {
                const dx = skel.group.position.x - px;
                const dz = skel.group.position.z - pz;
                const dist = Math.hypot(dx, dz);
                if (dist <= reach) {
                    const dot = (dx * forwardX + dz * forwardZ) / (dist || 1);
                    if (dot > -0.35 || dist < 1.5) {
                        const killed = skel.takeDamage(25, { x: forwardX, z: forwardZ });
                        if (killed) {
                            this.showToast("💀 Esqueleto desmontado!");
                        }
                    }
                }
            }
        }

        // 3. Smash Destructible Barrels
        for (const bar of this.castle.barrels) {
            if (!bar.destroyed) {
                const dist = Math.hypot(bar.x - px, bar.z - pz);
                if (dist <= reach) {
                    bar.destroyed = true;
                    bar.mesh.visible = false;
                    window.SoundManager.playHitEnemy();
                    this.showToast("🛢️ Barril antigo quebrado!");
                }
            }
        }
    }

    // ========================================================================
    // INTERACTION: COLLECT INGREDIENTS, USE MEDICINE, OR COOK AT CAULDRON
    // ========================================================================
    tryInteractOrCollect() {
        const px = this.player.group.position.x;
        const pz = this.player.group.position.z;

        // 1. Check Ingredients
        for (const ing of this.castle.ingredients) {
            if (!ing.collected) {
                const d = Math.hypot(ing.x - px, ing.z - pz);
                if (d <= 1.85) {
                    ing.collected = true;
                    ing.collectAnim = 1.0;
                    this.player.triggerCollectAnim();
                    window.SoundManager.playCollectIngredient();

                    if (this.collectedCounts[ing.id] !== undefined) {
                        this.collectedCounts[ing.id]++;
                    } else {
                        this.collectedCounts[ing.id] = 1;
                    }
                    this.showToast(`${ing.icon} Coletou: ${ing.name}!`);
                    this.checkAllIngredientsGathered();
                    this.updateRecipeHUD();
                    return;
                }
            }
        }

        // 2. Check Ancient Medicines
        for (const med of this.castle.medicines) {
            if (!med.collected) {
                const d = Math.hypot(med.x - px, med.z - pz);
                if (d <= 1.85) {
                    med.collected = true;
                    med.mesh.visible = false;
                    this.player.triggerCollectAnim();
                    window.SoundManager.playMedicineUse(med.isExpired);

                    if (!med.isExpired) {
                        this.player.contamination = Math.max(0, this.player.contamination - 65);
                        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 40);
                        this.showToast("🧪 Medicamento Antigo Puro! (+40 Vida, -65% Contaminação)");
                    } else {
                        // Expired medicine has unpredictable side-effect!
                        if (Math.random() < 0.5) {
                            this.player.contamination = Math.max(0, this.player.contamination - 35);
                            this.player.energy = 100;
                            this.showToast("⚠️ Medicamento Vencido Amargo! (-35% Contaminação, Energia Máxima!)");
                        } else {
                            this.player.contamination = Math.min(100, this.player.contamination + 18);
                            this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
                            this.showToast("🤢 Medicamento Vencido Instável! (+25 Vida, mas +18% Contaminação)");
                        }
                    }
                    this.updateStatsHUD();
                    return;
                }
            }
        }

        // 3. Check Cooking Cauldron if all ingredients are ready!
        if (this.castle.cauldron) {
            const dc = Math.hypot(this.castle.cauldron.x - px, this.castle.cauldron.z - pz);
            if (dc <= 2.35) {
                if (this.allIngredientsCollected) {
                    this.completeStageRecipe();
                } else {
                    this.showToast("🍲 O Caldeirão ferve! Colete todos os ingredientes da receita primeiro.");
                }
                return;
            }
        }

        // 4. Talk to Morgana, the Cauldron Witch
        if (this.castle.captiveNpc) {
            const dn = Math.hypot(this.castle.captiveNpc.x - px, this.castle.captiveNpc.z - pz);
            if (dn <= 2.5) {
                this.showDialogue("🧙‍♀️ Morgana, a Bruxa do Caldeirão", this.castle.captiveNpc.dialogue);
            }
        }
    }

    checkAllIngredientsGathered() {
        let complete = true;
        for (const [key, req] of Object.entries(this.requiredCounts)) {
            if ((this.collectedCounts[key] || 0) < req) {
                complete = false;
                break;
            }
        }
        if (complete && !this.allIngredientsCollected) {
            this.allIngredientsCollected = true;
            this.showBanner("INGREDIENTES COMPLETOS!", "Volte ao Caldeirão na sala inicial e pressione [E] para cozinhar!");
        }
    }

    completeStageRecipe() {
        this.player.isVictory = true;
        window.SoundManager.playRecipeComplete();
        document.exitPointerLock?.();

        const nextIdx = this.currentLevelIndex + 1;
        if (nextIdx < window.GAME_LEVELS.length) {
            this.savedLevelIndex = nextIdx;
            localStorage.setItem('castle_kitchen_save_level', String(nextIdx));
        }

        setTimeout(() => {
            const modal = document.getElementById('victory-modal');
            const titleEl = document.getElementById('victory-dish-title');
            const descEl = document.getElementById('victory-dish-desc');
            const nextBtn = document.getElementById('btn-next-stage');

            if (titleEl) titleEl.textContent = `🍲 ${this.currentConfig.recipeName} PREPARADA!`;
            if (nextIdx < window.GAME_LEVELS.length) {
                if (descEl) descEl.textContent = `O aroma mágico restaura suas energias e destranca o caminho para a próxima ala do castelo!`;
                if (nextBtn) nextBtn.textContent = `Avançar para Fase ${nextIdx + 1} ➔`;
            } else {
                if (descEl) descEl.textContent = `PARABÉNS! Você preparou A Última Receita no topo da Torre e libertou todas as prisioneiras do Castelo!`;
                if (nextBtn) nextBtn.textContent = `Jogar Novamente (Fase 1) ↺`;
            }
            if (modal) modal.style.display = 'flex';
        }, 1200);
    }

    // ========================================================================
    // HUD & UI UPDATES
    // ========================================================================
    updateRecipeHUD() {
        const titleEl = document.getElementById('hud-recipe-title');
        const listEl = document.getElementById('hud-recipe-list');
        const objEl = document.getElementById('hud-objective-text');
        const progressEl = document.getElementById('hud-grimoire-progress-fill');
        const countSummaryEl = document.getElementById('hud-grimoire-count-summary');

        if (titleEl) titleEl.textContent = this.currentConfig.recipeName;

        let totalReq = 0;
        let totalCur = 0;

        if (listEl) {
            listEl.innerHTML = '';
            for (const [key, reqQty] of Object.entries(this.requiredCounts)) {
                totalReq += reqQty;
                const cat = window.INGREDIENT_CATALOG[key] || { name: key, icon: '✨' };
                const curQty = Math.min(reqQty, this.collectedCounts[key] || 0);
                totalCur += curQty;
                const done = curQty >= reqQty;

                const li = document.createElement('li');
                li.className = done ? 'recipe-item done' : 'recipe-item';
                li.innerHTML = `
                    <div class="recipe-item-left">
                        <span class="recipe-ing-icon">${cat.icon}</span>
                        <span class="recipe-ing-name">${cat.name}</span>
                    </div>
                    <div class="recipe-item-right">
                        <span class="recipe-ing-qty">${curQty}/${reqQty}</span>
                        <span class="recipe-seal-icon">${done ? '✦' : '○'}</span>
                    </div>
                `;
                listEl.appendChild(li);
            }
        }

        const pct = totalReq > 0 ? Math.round((totalCur / totalReq) * 100) : 0;
        if (progressEl) progressEl.style.width = `${pct}%`;
        if (countSummaryEl) countSummaryEl.textContent = `${totalCur} de ${totalReq} ingredientes reunidos`;

        if (objEl) {
            if (this.allIngredientsCollected) {
                objEl.innerHTML = `✦ <strong>A infusão está pronta!</strong> Retorne ao Caldeirão de Morgana e pressione <kbd>E</kbd> para selar a receita.`;
                objEl.classList.add('objective-ready');
            } else {
                objEl.innerHTML = `Reúna os componentes arcanos espalhados pelas câmaras do castelo e evite os esporos venenosos.`;
                objEl.classList.remove('objective-ready');
            }
        }
    }

    updateStatsHUD() {
        const hpFill = document.getElementById('bar-hp-fill');
        const hpVal = document.getElementById('bar-hp-val');
        const contFill = document.getElementById('bar-contam-fill');
        const contVal = document.getElementById('bar-contam-val');
        const engFill = document.getElementById('bar-energy-fill');
        const engVal = document.getElementById('bar-energy-val');
        const statusBadge = document.getElementById('hud-disease-badge');
        const exprBadge = document.getElementById('hud-expression-badge');
        const stageBadge = document.getElementById('hud-stage-name');

        if (hpFill) hpFill.style.width = `${Math.max(0, Math.min(100, this.player.hp))}%`;
        if (hpVal) hpVal.textContent = `${Math.ceil(this.player.hp)}/100`;

        if (contFill) contFill.style.width = `${Math.max(0, Math.min(100, this.player.contamination))}%`;
        if (contVal) contVal.textContent = `${Math.floor(this.player.contamination)}%`;

        if (engFill) engFill.style.width = `${Math.max(0, Math.min(100, this.player.energy))}%`;
        if (engVal) engVal.textContent = `${Math.floor(this.player.energy)}%`;

        if (statusBadge) {
            statusBadge.textContent = `Estado: ${this.player.diseaseState}`;
            statusBadge.className = 'status-pill ' + (
                this.player.diseaseState === 'SAUDÁVEL' ? 'pill-healthy' :
                this.player.diseaseState === 'CONTAMINADA' ? 'pill-warn' : 'pill-danger'
            );
        }
        if (exprBadge) exprBadge.textContent = this.player.expression;
        if (stageBadge && this.currentConfig) stageBadge.textContent = this.currentConfig.title;
    }

    showToast(msg) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const t = document.createElement('div');
        t.className = 'game-toast';
        t.textContent = msg;
        container.appendChild(t);
        setTimeout(() => t.remove(), 3100);
    }

    showBanner(title, subtitle) {
        const b = document.getElementById('stage-banner');
        if (!b) return;
        document.getElementById('banner-title').textContent = title;
        document.getElementById('banner-sub').textContent = subtitle;
        b.classList.add('visible');
        setTimeout(() => b.classList.remove('visible'), 4200);
    }

    showDialogue(speaker, text) {
        const box = document.getElementById('npc-dialogue-box');
        if (!box) return;
        document.getElementById('npc-speaker-name').textContent = speaker;
        document.getElementById('npc-speaker-text').textContent = text;
        box.style.display = 'block';
        clearTimeout(this.dialogueTimeout);
        this.dialogueTimeout = setTimeout(() => {
            box.style.display = 'none';
        }, 7500);
    }

    // ========================================================================
    // MAIN GAME LOOP
    // ========================================================================
    animate() {
        requestAnimationFrame(() => this.animate());

        const dt = Math.min(0.05, this.clock.getDelta());
        this.totalTime += dt;

        // If in Main Menu, orbit camera gently around the Chibi Heroine in the Castle Kitchen
        if (this.inMenu) {
            this.castle.updateEnvironment(dt, this.totalTime);
            this.player.updateMenuIdle(dt);
            const angle = this.totalTime * 0.35;
            const px = this.player.group.position.x;
            const pz = this.player.group.position.z;
            this.camera.position.set(px + Math.sin(angle) * 3.8, 2.1, pz + Math.cos(angle) * 3.8);
            this.camera.lookAt(px, 1.05, pz);
            this.renderer.render(this.scene, this.camera);
            return;
        }

        if (this.isPaused) {
            this.renderer.render(this.scene, this.camera);
            return;
        }

        const px = this.player.group.position.x;
        const pz = this.player.group.position.z;

        // 1. Check Slowing Webs & Fungus Contamination
        this.player.inSlowWeb = false;
        for (const w of this.castle.webs) {
            if (!w.isCut && !w.isBlocking) {
                if (px >= w.minX && px <= w.maxX && pz >= w.minZ && pz <= w.maxZ) {
                    this.player.inSlowWeb = true;
                }
            }
        }

        let touchingFungus = false;
        for (const f of this.castle.fungi) {
            const df = Math.hypot(f.x - px, f.z - pz);
            if (df < f.radius) {
                touchingFungus = true;
                this.player.contamination = Math.min(100, this.player.contamination + dt * 24);
            }
        }
        if (touchingFungus) {
            this.fungusSoundTimer -= dt;
            if (this.fungusSoundTimer <= 0) {
                this.fungusSoundTimer = 0.9;
                window.SoundManager.playContaminationWarn();
                this.showToast("☣️ Esporos Tóxicos! Afaste-se dos fungos luminosos!");
            }
        }

        // 2. Auto-pickup or Prompt for nearby interactive items
        const promptEl = document.getElementById('interaction-prompt');
        let promptMsg = '';

        for (const ing of this.castle.ingredients) {
            if (!ing.collected) {
                const d = Math.hypot(ing.x - px, ing.z - pz);
                if (d < 0.72) {
                    // Instant intuitive collection when walking right over the ingredient, or press E from further!
                    this.tryInteractOrCollect();
                    break;
                } else if (d <= 1.85) {
                    promptMsg = `[E] Coletar ${ing.icon} ${ing.name}`;
                }
            }
        }

        if (!promptMsg) {
            for (const med of this.castle.medicines) {
                if (!med.collected && Math.hypot(med.x - px, med.z - pz) <= 1.85) {
                    promptMsg = `[E] Tomar 🧪 Medicamento Antigo`;
                    break;
                }
            }
        }

        if (!promptMsg && this.castle.cauldron) {
            const dc = Math.hypot(this.castle.cauldron.x - px, this.castle.cauldron.z - pz);
            if (dc <= 2.35) {
                promptMsg = this.allIngredientsCollected
                    ? `[E] 🍲 Cozinhar ${this.currentConfig.recipeName}!`
                    : `🍲 Caldeirão Real (Faltam ingredientes da receita)`;
            }
        }

        if (!promptMsg) {
            for (const w of this.castle.webs) {
                if (!w.isCut && Math.hypot(w.x - px, w.z - pz) <= 2.1) {
                    promptMsg = `[Clique Esq] 🔪 Cortar Teia de Aranha`;
                    break;
                }
            }
        }

        if (promptEl) {
            if (promptMsg) {
                promptEl.textContent = promptMsg;
                promptEl.style.display = 'block';
            } else {
                promptEl.style.display = 'none';
            }
        }

        // 3. Update Skeletons & Check Proximity for Fear Expression
        let nearEnemy = false;
        const checkCol = (x, z, r) => this.castle.checkCollision(x, z, r);
        for (const skel of this.castle.enemies) {
            skel.update(dt, this.player, this.camera, checkCol);
            if (!skel.isDead) {
                const d = Math.hypot(skel.group.position.x - px, skel.group.position.z - pz);
                if (d < 4.2) nearEnemy = true;
            }
        }

        // 4. Update Protagonist & Handle Death / Respawn Modal
        this.player.update(dt, this.input, this.cameraYaw, checkCol, nearEnemy);
        if (this.player.isDead && !this.gameOverShown) {
            this.gameOverShown = true;
            document.exitPointerLock?.();
            setTimeout(() => {
                if (!this.player.isDead) return;
                const goModal = document.getElementById('gameover-modal');
                const goReason = document.getElementById('gameover-reason');
                if (goReason) goReason.textContent = this.player.deathReason;
                if (goModal) goModal.style.display = 'flex';
            }, 650);
        }

        // 5. Update Castle Environment
        this.castle.updateEnvironment(dt, this.totalTime);

        // 6. Third-Person Camera with Wall Collision Pull-In
        const targetX = this.player.group.position.x;
        const targetY = this.player.group.position.y + 1.15;
        const targetZ = this.player.group.position.z;

        const idealOffsetX = Math.sin(this.cameraYaw) * Math.cos(this.cameraPitch) * this.cameraDist;
        const idealOffsetY = Math.sin(this.cameraPitch) * this.cameraDist;
        const idealOffsetZ = Math.cos(this.cameraYaw) * Math.cos(this.cameraPitch) * this.cameraDist;

        // Step along camera ray to avoid clipping inside castle stone walls
        let finalFraction = 1.0;
        for (let s = 0.2; s <= 1.0; s += 0.15) {
            const cx = targetX + idealOffsetX * s;
            const cz = targetZ + idealOffsetZ * s;
            if (this.castle.checkCollision(cx, cz, 0.25, true)) {
                finalFraction = Math.max(0.28, s - 0.15);
                break;
            }
        }

        this.camera.position.set(
            targetX + idealOffsetX * finalFraction,
            targetY + idealOffsetY * finalFraction,
            targetZ + idealOffsetZ * finalFraction
        );
        this.camera.lookAt(targetX, targetY, targetZ);

        // 7. Update HUD & Minimap Radar
        this.updateStatsHUD();
        this.renderMinimap();

        // 8. Contextual Controls Bar (Only visible near the Cauldron / Witch!)
        const controlsBar = document.getElementById('hud-controls-bar');
        if (controlsBar && this.castle.cauldron) {
            const distToCauldron = Math.hypot(this.castle.cauldron.x - px, this.castle.cauldron.z - pz);
            if (distToCauldron <= 3.8) {
                controlsBar.classList.add('visible-near-cauldron');
            } else {
                controlsBar.classList.remove('visible-near-cauldron');
            }
        }

        this.renderer.render(this.scene, this.camera);
    }

    renderMinimap() {
        const canvas = document.getElementById('minimap-canvas');
        if (!canvas || !this.currentConfig) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const radius = cx - 3;

        ctx.clearRect(0, 0, w, h);

        ctx.save();
        // Circular clipping for compass minimap
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.clip();

        // Dark gothic slate background
        ctx.fillStyle = '#0f0a17';
        ctx.fillRect(0, 0, w, h);

        const grid = this.currentConfig.grid;
        const rows = grid.length;
        const cols = grid[0].length;
        const cellW = w / cols;
        const cellH = h / rows;
        const ts = this.castle.tileSize;
        const halfW = (cols * ts) / 2;
        const halfD = (rows * ts) / 2;

        // Draw corridors and stone walls
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (grid[r][c] === '#') {
                    ctx.fillStyle = '#1e142b';
                    ctx.fillRect(c * cellW, r * cellH, cellW + 0.5, cellH + 0.5);
                    ctx.strokeStyle = '#2d1f40';
                    ctx.lineWidth = 0.5;
                    ctx.strokeRect(c * cellW, r * cellH, cellW, cellH);
                } else {
                    ctx.fillStyle = '#0b0612';
                    ctx.fillRect(c * cellW, r * cellH, cellW + 0.5, cellH + 0.5);
                }
            }
        }

        const worldToMap = (wx, wz) => ({
            mx: ((wx + halfW) / (cols * ts)) * w,
            mz: ((wz + halfD) / (rows * ts)) * h
        });

        // 1. Draw Webs
        for (const web of this.castle.webs) {
            if (!web.isCut) {
                const p = worldToMap(web.x, web.z);
                ctx.fillStyle = web.isBlocking ? 'rgba(216, 226, 239, 0.45)' : 'rgba(127, 143, 166, 0.35)';
                ctx.fillRect(p.mx - 2.5, p.mz - 2.5, 5, 5);
            }
        }

        // 2. Draw Cauldron of the Witch (Golden Glow & Flame Icon)
        if (this.castle.cauldron) {
            const p = worldToMap(this.castle.cauldron.x, this.castle.cauldron.z);
            // Ambient warm pulse
            const pulse = 1.0 + Math.sin(this.totalTime * 4.0) * 0.25;
            const grad = ctx.createRadialGradient(p.mx, p.mz, 1, p.mx, p.mz, 10 * pulse);
            grad.addColorStop(0, 'rgba(255, 204, 34, 0.85)');
            grad.addColorStop(0.5, 'rgba(255, 140, 0, 0.40)');
            grad.addColorStop(1, 'rgba(255, 140, 0, 0.0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.mx, p.mz, 10 * pulse, 0, Math.PI * 2);
            ctx.fill();

            // Core Cauldron Icon
            ctx.fillStyle = '#ffd32a';
            ctx.beginPath();
            ctx.arc(p.mx, p.mz, 3.8, 0, Math.PI * 2);
            ctx.fill();
        }

        // 3. Draw Ingredients (Glowing Emerald Diamonds)
        for (const ing of this.castle.ingredients) {
            if (!ing.collected) {
                const p = worldToMap(ing.x, ing.z);
                ctx.fillStyle = 'rgba(56, 255, 136, 0.25)';
                ctx.beginPath();
                ctx.arc(p.mx, p.mz, 5.5, 0, Math.PI * 2);
                ctx.fill();

                // Diamond icon
                ctx.fillStyle = '#38ff88';
                ctx.beginPath();
                ctx.moveTo(p.mx, p.mz - 3.2);
                ctx.lineTo(p.mx + 3.0, p.mz);
                ctx.lineTo(p.mx, p.mz + 3.2);
                ctx.lineTo(p.mx - 3.0, p.mz);
                ctx.closePath();
                ctx.fill();
            }
        }

        // 4. Draw Skeletons (Crimson Danger Diamonds)
        for (const skel of this.castle.enemies) {
            if (!skel.isDead) {
                const p = worldToMap(skel.group.position.x, skel.group.position.z);
                ctx.fillStyle = 'rgba(255, 51, 85, 0.35)';
                ctx.beginPath();
                ctx.arc(p.mx, p.mz, 5, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#ff4757';
                ctx.beginPath();
                ctx.moveTo(p.mx, p.mz - 3.0);
                ctx.lineTo(p.mx + 2.8, p.mz);
                ctx.lineTo(p.mx, p.mz + 3.0);
                ctx.lineTo(p.mx - 2.8, p.mz);
                ctx.closePath();
                ctx.fill();
            }
        }

        // 5. Draw Player (Ayaka) Directional Arrow + Vision Cone!
        const pp = worldToMap(this.player.group.position.x, this.player.group.position.z);
        const heading = this.player.facingAngle || 0;

        ctx.save();
        ctx.translate(pp.mx, pp.mz);
        ctx.rotate(-heading); // Map 2D orientation

        // Soft Forward Vision Cone
        const coneGrad = ctx.createRadialGradient(0, 0, 2, 0, 16, 22);
        coneGrad.addColorStop(0, 'rgba(0, 242, 255, 0.35)');
        coneGrad.addColorStop(0.7, 'rgba(0, 242, 255, 0.12)');
        coneGrad.addColorStop(1, 'rgba(0, 242, 255, 0.0)');
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 22, (Math.PI / 2) - 0.45, (Math.PI / 2) + 0.45);
        ctx.closePath();
        ctx.fill();

        // Directional Player Arrow (Pointing Forward)
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#00f2ff';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.lineTo(-4, -4);
        ctx.lineTo(0, -2);
        ctx.lineTo(4, -4);
        ctx.closePath();
        ctx.fill();

        ctx.restore();

        // Subtle Radial Edge Shadow inside compass
        const rimShadow = ctx.createRadialGradient(cx, cy, radius - 8, cx, cy, radius);
        rimShadow.addColorStop(0, 'rgba(0, 0, 0, 0.0)');
        rimShadow.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
        ctx.fillStyle = rimShadow;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore(); // Restore unclipped state

        // Draw Ornate Antique Gold Compass Bezel Ring
        ctx.strokeStyle = '#c99e5a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(212, 168, 87, 0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, radius - 3, 0, Math.PI * 2);
        ctx.stroke();

        // Cardinal Direction Points (N, S, L, O)
        ctx.font = 'bold 8px "Cinzel", Georgia, serif';
        ctx.fillStyle = '#ffe299';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('N', cx, 8);
        ctx.fillText('S', cx, h - 8);
        ctx.fillText('L', w - 8, cy);
        ctx.fillText('O', 8, cy);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.Game = new CastleKitchenGame();
    window.Game.init();
});
