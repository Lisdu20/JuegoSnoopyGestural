// config.js

// --- REFERENCIAS A ELEMENTOS DEL DOM ---
export const arena = document.getElementById('arena');
export const player = document.getElementById('player');
export const posOut = document.getElementById('pos');
export const speedVal = document.getElementById('speedVal');
export const audioPasos = document.getElementById('sfxCaminar');
export const audioChoque = document.getElementById('sfxChoque');
export const sfxAtrapar = document.getElementById("sfxAtrapar");
export const sfxPerderVida = document.getElementById("sfxPerderVida");
export const sfxGanar = document.getElementById("sfxGanar");
export const sfxPerder = document.getElementById("sfxPerder");
export const sfxInicio = document.getElementById("sfxIniciar");

// Elementos de Control por Gestos
export const video = document.getElementById('video');
export const btnStart = document.getElementById('btnStart');
export const btnStop = document.getElementById('btnStop');
export const btnCalibrate = document.getElementById('btnCalibrate');
export const camStatus = document.getElementById('camStatus');
export const handCanvas = document.getElementById('handCanvas');
export const ctx = handCanvas.getContext('2d');
export const dxVal = document.getElementById('dxVal');
export const dyVal = document.getElementById('dyVal');
export const barX = document.getElementById('barX');
export const barY = document.getElementById('barY');

// --- ESTADO GLOBAL DEL JUEGO ---
export const estado = {
    x: 24,
    y: 24,
    velocidad: (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--speed')) || 200) * 1.35,
    direccion: "derecha",
    teclas: new Set(),
    ultimoTiempo: performance.now(),
    caminando: false,
    gestureControl: false,
    lastIndexPoint: null,
    center: { x: 0.5, y: 0.5 },
    deadzone: 0.08,
    fallers: [],
    nextSpawnAt: 0,
    score: 0,
    scoreEl: null,
    lives: 3,
    livesEl: null,
    gameOver: false,
    gameStarted: false,
    animationFrameId: null
};

// --- CONFIG DE CAÍDA ---
export const FALLER_CONFIG = {
    imgSrc: "assets/amigo.png",
    minSpawnMs: 2200,
    maxSpawnMs: 4200,
    minRotDegPerSec: 40,
    maxRotDegPerSec: 120,
    minVy: 35,
    maxVy: 80,
    gravity: 140,
    swayAmp: 30,
    swaySpeed: 2.6,
    terminalVy: 160
};