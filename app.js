// app.js

// Importación de MediaPipe (debe estar en el módulo de nivel superior)
import { HandLandmarker } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest";

// Importar estado, configuración y elementos del DOM
import {
  estado, FALLER_CONFIG, arena, player, sfxAtrapar, sfxPerderVida,
  sfxGanar, sfxPerder, sfxInicio, video, dxVal, barX, btnStart,
  btnStop, btnCalibrate, ctx
} from './config.js';

// Importar módulos de lógica
import { randInt } from './utils.js';
import {
  crearScoreHUD, actualizarScoreHUD, crearVidasHUD,
  actualizarVidasHUD, mostrarPantallaInicio, mostrarPantallaFin,
  limpiarOverlay
} from './ui.js';
import { iniciarPasos, detenerPasos, reproducirChoque } from './audio.js';
import {
  setupHandTracking, resizeCanvas, startCam,
  stopCam, calibrate, handLandmarker, drawUtils
} from './gestos.js';
import { spawnFaller } from './faller.js';
import { getPlayerAABB, aabbIntersects } from './colisiones.js';
import { colocarEnSuelo, limitarBordes, actualizarJugador } from './player.js';

// --- LÓGICA PRINCIPAL DEL JUEGO ---

function iniciarJuego() {
  try {
    sfxInicio.currentTime = 0;
  } catch (e) { }
  sfxInicio.play().catch(() => { });

  limpiarOverlay('startScreen');
  limpiarOverlay('gameOverlay');

  estado.gameStarted = true;
  estado.gameOver = false;
  estado.score = 0;
  estado.lives = 3;

  estado.fallers.forEach(f => f.destroy());
  estado.fallers = [];
  estado.nextSpawnAt = performance.now() + 1800;

  const rect = arena.getBoundingClientRect();
  estado.x = rect.width / 2 - player.offsetWidth / 2;
  estado.direccion = "derecha";
  player.src = "assets/snoopy_derecha.png";

  colocarEnSuelo(); // De player.js
  actualizarScoreHUD(); // De ui.js
  actualizarVidasHUD(); // De ui.js

  estado.ultimoTiempo = performance.now();

  if (estado.animationFrameId) {
    cancelAnimationFrame(estado.animationFrameId);
    estado.animationFrameId = null;
  }

  estado.animationFrameId = requestAnimationFrame(bucleJuego);
  arena.focus();
}

function reiniciarJuego() {
  limpiarOverlay('gameOverlay');
  estado.teclas.clear();
  if (estado.animationFrameId) {
    cancelAnimationFrame(estado.animationFrameId);
    estado.animationFrameId = null;
  }
  estado.fallers.forEach(f => f.destroy());
  estado.fallers = [];
  iniciarJuego();
}

function onFallerMissed() {
  if (estado.gameOver) return;
  estado.lives = Math.max(0, estado.lives - 1);
  actualizarVidasHUD(); // De ui.js
  sfxPerderVida.currentTime = 0;
  sfxPerderVida.play();
  if (estado.lives <= 0) {
    endGame(false);
  }
}

function endGame(gano) {
  if (estado.gameOver) return;
  estado.gameOver = true;
  estado.gameStarted = false;
  detenerPasos(); // De audio.js

  if (gano) {
    sfxGanar.currentTime = 0;
    sfxGanar.play();
  } else {
    sfxPerder.currentTime = 0;
    sfxPerder.play();
  }

  // De ui.js - Pasa la función 'reiniciarJuego' como callback
  mostrarPantallaFin(gano, reiniciarJuego);
}

// --- BUCLE PRINCIPAL ---
function bucleJuego(ahora) {
  if (estado.gameOver || !estado.gameStarted) return;

  const dt = Math.min(0.032, (ahora - estado.ultimoTiempo) / 1000);
  estado.ultimoTiempo = ahora;

  ctx.clearRect(0, 0, handCanvas.width, handCanvas.height);
  let gestureVx = 0;

  // Lógica de gestos (usa variables de gestos.js)
  if (estado.gestureControl && video.readyState >= 2 && handLandmarker) {
    const results = handLandmarker.detectForVideo(video, ahora);
    if (results.landmarks && results.landmarks[0]) {
      const lm = results.landmarks[0];
      const tip = lm[8];
      estado.lastIndexPoint = { x: tip.x, y: tip.y };

      drawUtils.drawLandmarks(lm, { color: '#65d6ff', lineWidth: 2 });
      drawUtils.drawConnectors(lm, HandLandmarker.HAND_CONNECTIONS, { color: '#22d3ee', lineWidth: 2 });

      const dx = tip.x - estado.center.x;
      if (dxVal) dxVal.textContent = dx.toFixed(3);
      if (barX) barX.style.width = `${Math.min(100, Math.abs(dx) * 200)}%`;
      gestureVx = Math.abs(dx) > estado.deadzone ? -Math.sign(dx) : 0;
    }
  }

  let keyVx = 0;
  if (estado.teclas.has('ArrowLeft')) keyVx -= 1;
  if (estado.teclas.has('ArrowRight')) keyVx += 1;

  let vx = Math.max(-1, Math.min(1, keyVx + gestureVx));
  const prevX = estado.x;
  estado.x += vx * estado.velocidad * dt;

  limitarBordes(); // De player.js

  if (vx > 0 && estado.direccion !== "derecha") {
    player.src = "assets/snoopy_derecha.png";
    estado.direccion = "derecha";
  }
  if (vx < 0 && estado.direccion !== "izquierda") {
    player.src = "assets/snoopy_izquierda.png";
    estado.direccion = "izquierda";
  }

  const enMovimiento = (vx !== 0);
  const seMovio = (Math.round(estado.x) !== Math.round(prevX));

  // Lógica de audio (de audio.js)
  if (enMovimiento && seMovio) iniciarPasos();
  else if (enMovimiento && !seMovio) { detenerPasos(); reproducirChoque(); }
  else { detenerPasos(); }

  actualizarJugador(); // De player.js

  // Lógica de Fallers (de faller.js y utils.js)
  if (ahora >= estado.nextSpawnAt) { // 1. Quitar la comprobación de .length
    spawnFaller(onFallerMissed);
    // Probabilidad de un segundo
    const PROBABILIDAD_DOBLE = 0.10;
    if (estado.fallers.length < 5 && Math.random() < PROBABILIDAD_DOBLE) {
      setTimeout(() => spawnFaller(onFallerMissed), 250); // Pequeño delay para que no salgan pegados
    }
    // 4. Resetear el tiempo para la SIGUIENTE oleada
    const delay = randInt(FALLER_CONFIG.minSpawnMs, FALLER_CONFIG.maxSpawnMs);
    estado.nextSpawnAt = ahora + delay;
  }
  if (estado.fallers.length) {
    const vivos = [];
    const pAABB = getPlayerAABB(); // De colisiones.js
    for (const f of estado.fallers) {
      const alive = f.update(dt);
      if (alive) {
        const fAABB = f.getAABB();
        if (aabbIntersects(pAABB, fAABB)) { // De colisiones.js
          f.destroy();
          estado.score += 1;
          actualizarScoreHUD(); // De ui.js
          sfxAtrapar.currentTime = 0;
          sfxAtrapar.play();
          if (estado.score >= 10) endGame(true);
        } else vivos.push(f);
      }
    }
    estado.fallers = vivos;
  }

  estado.animationFrameId = requestAnimationFrame(bucleJuego);
}

// --- EVENTOS DE TECLADO ---
document.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'Spacebar') {
    e.preventDefault();
    if (estado.gameOver) {
      reiniciarJuego();
      return;
    }
    if (!estado.gameStarted) {
      iniciarJuego();
      return;
    }
  }
  if (e.key.toLowerCase() === 'c' && !btnCalibrate.disabled) calibrate();
  estado.teclas.add(e.key);
});
document.addEventListener('keyup', (e) => estado.teclas.delete(e.key));

// --- BOTONES CAMARA (de gestos.js) ---
btnStart.onclick = startCam;
btnStop.onclick = stopCam;
btnCalibrate.onclick = calibrate;

// --- INIT ---
window.addEventListener('resize', resizeCanvas); // de gestos.js
window.addEventListener('load', () => {
  resizeCanvas(); // de gestos.js
  crearScoreHUD(); // de ui.js
  crearVidasHUD(); // de ui.js
  mostrarPantallaInicio(iniciarJuego); // de ui.js, pasa callback
});