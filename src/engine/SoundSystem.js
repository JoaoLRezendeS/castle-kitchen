// ============================================================================
// CASTLE KITCHEN: THE LAST RECIPE — AUDIO ENGINE (Web Audio API Synthesizer)
// ============================================================================
class SoundSystem {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.bgmVolume = 0.25;
        this.sfxVolume = 0.55;
        this.bgmTimer = null;
        this.stepCooldown = 0;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playTone(freq, type, duration, vol = 0.3, slideFreq = null) {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideFreq) {
            osc.frequency.exponentialRampToValueAtTime(slideFreq, now + duration);
        }
        gain.gain.setValueAtTime(vol * this.sfxVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
    }

    playNoise(duration, filterFreq = 1000, vol = 0.3) {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(filterFreq, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol * this.sfxVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    playStep(dt, isRunning) {
        this.stepCooldown -= dt;
        if (this.stepCooldown <= 0) {
            this.stepCooldown = isRunning ? 0.26 : 0.42;
            this.playNoise(0.06, 320 + Math.random() * 120, 0.22);
            this.playTone(95 + Math.random() * 25, 'triangle', 0.05, 0.15, 55);
        }
    }

    playKnifeSlash() {
        this.init();
        this.playNoise(0.14, 2400, 0.45);
        this.playTone(680, 'sawtooth', 0.12, 0.25, 180);
    }

    playWebCut() {
        this.init();
        this.playNoise(0.18, 3200, 0.5);
        this.playTone(920, 'triangle', 0.14, 0.3, 300);
    }

    playHitEnemy() {
        this.init();
        this.playNoise(0.12, 900, 0.5);
        this.playTone(210, 'square', 0.14, 0.35, 85);
    }

    playBonesCollapse() {
        this.init();
        const delays = [0, 0.07, 0.15, 0.24, 0.35];
        delays.forEach((d, idx) => {
            setTimeout(() => {
                this.playNoise(0.08, 1400 - idx * 150, 0.4);
                this.playTone(380 - idx * 45, 'triangle', 0.09, 0.3, 140);
            }, d * 1000);
        });
    }

    playCollectIngredient() {
        this.init();
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, i) => {
            setTimeout(() => this.playTone(n, 'sine', 0.18, 0.35), i * 65);
        });
    }

    playMedicineUse(isExpired = false) {
        this.init();
        if (!isExpired) {
            [440, 554.37, 659.25, 880].forEach((n, i) => {
                setTimeout(() => this.playTone(n, 'triangle', 0.22, 0.38), i * 75);
            });
        } else {
            [380, 310, 220, 155].forEach((n, i) => {
                setTimeout(() => this.playTone(n, 'sawtooth', 0.22, 0.38), i * 85);
            });
        }
    }

    playContaminationWarn() {
        this.init();
        this.playTone(165, 'sawtooth', 0.32, 0.3, 115);
    }

    playPlayerDamage() {
        this.init();
        this.playNoise(0.2, 500, 0.6);
        this.playTone(290, 'sawtooth', 0.25, 0.45, 110);
    }

    playRecipeComplete() {
        this.init();
        const fanfare = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
        const times = [0, 130, 260, 390, 580, 740];
        fanfare.forEach((freq, idx) => {
            setTimeout(() => {
                this.playTone(freq, 'triangle', idx === 5 ? 0.6 : 0.22, 0.45);
            }, times[idx]);
        });
    }

    startAmbientMusic() {
        this.init();
        if (this.bgmTimer) return;
        // Medieval dark minor harp/lute arpeggio loop (D Dorian / Aeolian mystery)
        const scale = [146.83, 164.81, 174.61, 220.00, 261.63, 233.08, 220.00, 174.61];
        let step = 0;
        this.bgmTimer = setInterval(() => {
            if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
            const note = scale[step % scale.length];
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(note, now);
            gain.gain.setValueAtTime(0.08 * this.bgmVolume, now);
            gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.4);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 1.45);

            // Sub drone on beat 0
            if (step % 8 === 0) {
                const bass = this.ctx.createOscillator();
                const bgain = this.ctx.createGain();
                bass.type = 'triangle';
                bass.frequency.setValueAtTime(73.42, now);
                bgain.gain.setValueAtTime(0.11 * this.bgmVolume, now);
                bgain.gain.exponentialRampToValueAtTime(0.001, now + 3.8);
                bass.connect(bgain);
                bgain.connect(this.ctx.destination);
                bass.start(now);
                bass.stop(now + 3.9);
            }
            step++;
        }, 650);
    }
}

window.SoundManager = new SoundSystem();
