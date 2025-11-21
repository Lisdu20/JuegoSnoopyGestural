// gestos.js

import { FilesetResolver, HandLandmarker, DrawingUtils } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest";
import { estado, arena, handCanvas, ctx, video, btnStart, btnStop, btnCalibrate, camStatus } from './config.js';

// Exporta las variables que se crearán dinámicamente
export let handLandmarker;
export let drawUtils;

export async function setupHandTracking() {
    const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm");
    handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-assets/hand_landmarker.task" },
        runningMode: "VIDEO",
        numHands: 1,
        minTrackingConfidence: 0.4,
        minDetectionConfidence: 0.4,
    });
    drawUtils = new DrawingUtils(ctx);
    console.log("Hand Landmarker listo.");
}

export function resizeCanvas() {
    const r = arena.getBoundingClientRect();
    handCanvas.width = r.width;
    handCanvas.height = r.height;
}

export async function startCam() {
    if (!handLandmarker) {
        camStatus.textContent = 'Cargando cámara...';
        await setupHandTracking();
    }
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        video.srcObject = stream;
        await video.play();
        btnStart.disabled = true; btnStop.disabled = false; btnCalibrate.disabled = false;
        camStatus.textContent = 'Cámara activa';
        camStatus.className = 'pill ok';
        estado.gestureControl = true;
    } catch (err) {
        console.error(err);
        camStatus.textContent = 'Permiso denegado';
        camStatus.className = 'pill danger';
    }
}

export function stopCam() {
    const stream = video.srcObject;
    if (stream) for (const t of stream.getTracks()) t.stop();
    video.srcObject = null;
    btnStart.disabled = false; btnStop.disabled = true; btnCalibrate.disabled = true;
    camStatus.textContent = 'Cámara inactiva';
    camStatus.className = 'pill warn';
    estado.gestureControl = false;
    ctx.clearRect(0, 0, handCanvas.width, handCanvas.height);
}

export function calibrate() {
    if (estado.lastIndexPoint) {
        estado.center.x = estado.lastIndexPoint.x;
        estado.center.y = estado.lastIndexPoint.y;
    }
}