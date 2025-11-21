// player.js
import { estado, arena, player, posOut, speedVal } from './config.js';
import { alturaSuelo } from './utils.js';

export function actualizarJugador() {
    player.style.transform = `translate(${estado.x}px, ${estado.y}px)`;
    if (posOut) posOut.textContent = `${estado.x.toFixed(0)}, ${estado.y.toFixed(0)}`;
    if (speedVal) speedVal.textContent = estado.velocidad.toFixed(0);
}

export function colocarEnSuelo() {
    const rect = arena.getBoundingClientRect();
    const ph = player.offsetHeight || 0;
    const gh = alturaSuelo();
    const targetY = Math.max(0, rect.height - ph - gh);
    estado.y = targetY;
    estado.x = Math.max(8, Math.min(estado.x, rect.width - player.offsetWidth - 8));
    actualizarJugador();
}

export function limitarBordes() {
    const rect = arena.getBoundingClientRect();
    const pw = player.offsetWidth;
    estado.x = Math.max(8, Math.min(estado.x, rect.width - pw - 8));
    colocarEnSuelo();
}