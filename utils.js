// utils.js

export function leerVariableCss(nombre, valorDefecto) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();
    if (!v) return valorDefecto;
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : valorDefecto;
}

export function alturaSuelo() { return leerVariableCss('--ground-h', 130); }

export function rand(min, max) { return Math.random() * (max - min) + min; }

export function randInt(min, max) { return Math.floor(rand(min, max + 1)); }