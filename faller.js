// faller.js

import { FALLER_CONFIG, arena, estado } from './config.js';
import { rand, alturaSuelo } from './utils.js';

export class Faller {
    constructor(arenaEl, imgSrc, onMissedCallback) {
        this.arena = arenaEl;
        this.onMissed = onMissedCallback; // Guardamos el callback

        this.el = document.createElement('img');
        this.el.className = 'faller';
        this.el.src = imgSrc;
        this.el.alt = 'Faller';

        this.w = 72; this.h = 72;
        this.el.addEventListener('load', () => {
            this.w = this.el.naturalWidth || this.w;
            this.h = this.el.naturalHeight || this.h;
        }, { once: true });

        const rect = arenaEl.getBoundingClientRect();
        const margen = 12;
        this.baseX = rand(margen, Math.max(margen, rect.width - margen - this.w));
        this.y = -this.h - rand(0, 120);
        this.vy = rand(FALLER_CONFIG.minVy, FALLER_CONFIG.maxVy);

        this.angle = rand(0, 360);
        this.rotSpeed = rand(FALLER_CONFIG.minRotDegPerSec, FALLER_CONFIG.maxRotDegPerSec);
        this.swayAmp = FALLER_CONFIG.swayAmp;
        this.swaySpeed = FALLER_CONFIG.swaySpeed;
        this.elapsed = 0;

        this.x = this.baseX;
        arenaEl.appendChild(this.el);
    }

    getGroundY() {
        const rect = this.arena.getBoundingClientRect();
        return Math.max(0, rect.height - this.h - alturaSuelo());
    }

    update(dt) {
        this.vy = Math.min(
            this.vy + FALLER_CONFIG.gravity * dt,
            FALLER_CONFIG.terminalVy
        );
        this.y += this.vy * dt;

        this.elapsed += dt;
        this.angle += this.rotSpeed * dt;
        this.x = this.baseX + Math.sin(this.elapsed * this.swaySpeed) * this.swayAmp;

        this.el.style.transform = `translate(${this.x}px, ${this.y}px) rotate(${this.angle}deg)`;

        if (this.y >= this.getGroundY()) {
            this.destroy();
            this.onMissed(); // Llamamos al callback en lugar de a la función global
            return false;
        }
        return true;
    }

    destroy() {
        if (this.el && this.el.parentNode) this.el.parentNode.removeChild(this.el);
    }

    getAABB() {
        const shrinkX = this.w * 0.25;
        const shrinkY = this.h * 0.25;
        return {
            x: this.x + shrinkX / 2,
            y: this.y + shrinkY / 2,
            w: this.w - shrinkX,
            h: this.h - shrinkY
        };
    }
}

export function spawnFaller(onMissedCallback) {
    // Pasa el callback al constructor del Faller
    const f = new Faller(arena, FALLER_CONFIG.imgSrc, onMissedCallback);
    estado.fallers.push(f);
}