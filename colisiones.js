// colisiones.js

import { estado, player } from './config.js';

export function getPlayerAABB() {
    const w = player.offsetWidth || 64;
    const h = player.offsetHeight || 64;
    const shrinkX = w * 0.25;
    const shrinkY = h * 0.2;
    return {
        x: estado.x + shrinkX / 2,
        y: estado.y + shrinkY / 2,
        w: w - shrinkX,
        h: h - shrinkY
    };
}

export function aabbIntersects(a, b) {
    return (a.x < b.x + b.w) && (a.x + a.w > b.x) && (a.y < b.y + b.h) && (a.y + a.h > b.y);
}