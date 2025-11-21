// ui.js

import { arena, estado } from './config.js';

export function crearScoreHUD() {
    const el = document.createElement('div');
    el.className = 'score-hud';
    el.textContent = 'Atrapados: 0';
    arena.appendChild(el);
    estado.scoreEl = el;
}

export function actualizarScoreHUD() {
    if (estado.scoreEl) estado.scoreEl.textContent = `Atrapados: ${estado.score}`;
}

export function crearVidasHUD() {
    const el = document.createElement('div');
    el.className = 'lives-hud';
    arena.appendChild(el);
    estado.livesEl = el;
    actualizarVidasHUD();
}

export function actualizarVidasHUD() {
    if (!estado.livesEl) return;
    estado.livesEl.innerHTML = '';
    for (let i = 0; i < estado.lives; i++) {
        const img = document.createElement('img');
        img.src = 'assets/corazon.png';
        img.alt = 'Vida';
        img.className = 'life-icon';
        estado.livesEl.appendChild(img);
    }
}

export function mostrarPantallaInicio(onStartCallback) {
    const overlay = document.createElement('div');
    overlay.className = 'start-screen';
    overlay.id = 'startScreen';

    const title = document.createElement('h1');
    title.className = 'start-title';
    title.textContent = '¡Atrapa a los amigos de Snoopy!';

    const subtitle = document.createElement('p');
    subtitle.className = 'start-subtitle';
    subtitle.textContent = 'Presiona ESPACIO o haz clic para comenzar';

    const btnStartGame = document.createElement('button');
    btnStartGame.className = 'overlay-button';
    btnStartGame.textContent = 'INICIAR JUEGO (Espacio)';
    btnStartGame.onclick = onStartCallback; // Usa el callback

    overlay.appendChild(title);
    overlay.appendChild(subtitle);
    overlay.appendChild(btnStartGame);
    arena.appendChild(overlay);
}

export function mostrarPantallaFin(gano, onRestartCallback) {
    const overlay = document.createElement('div');
    overlay.className = 'game-overlay';
    overlay.id = 'gameOverlay';

    const msg = document.createElement('div');
    msg.className = 'overlay-msg';
    msg.innerHTML = gano
        ? '¡Ganaste! 🎉<br> Atrapaste a 10 amigos.'
        : 'Game Over 😢<br>Te quedaste sin vidas.';

    const btnRestart = document.createElement('button');
    btnRestart.className = 'overlay-button';
    btnRestart.textContent = 'JUGAR DE NUEVO (Espacio)';
    btnRestart.onclick = onRestartCallback; // Usa el callback

    overlay.appendChild(msg);
    overlay.appendChild(btnRestart);
    arena.appendChild(overlay);
}

export function limpiarOverlay(id) {
    const overlay = document.getElementById(id);
    if (overlay) overlay.remove();
}