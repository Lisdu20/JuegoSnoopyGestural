// audio.js

import { estado, audioPasos, audioChoque } from './config.js';

let pasosSonando = false;
let ultimoChoque = 0;

function reproducirPasos() {
    if (pasosSonando || !estado.caminando) return;
    pasosSonando = true;
    try { audioPasos.currentTime = 0; } catch (e) { }
    audioPasos.play().catch(() => { });
    audioPasos.onended = () => {
        pasosSonando = false;
        if (estado.caminando) setTimeout(() => reproducirPasos(), 0);
    };
}

export function iniciarPasos() {
    if (!estado.caminando) {
        estado.caminando = true;
        reproducirPasos();
    }
}

export function detenerPasos() {
    estado.caminando = false;
}

export function reproducirChoque() {
    const ahora = performance.now();
    if (ahora - ultimoChoque > 250) {
        try { audioChoque.currentTime = 0; } catch (e) { }
        audioChoque.play().catch(() => { });
        ultimoChoque = ahora;
    }
}