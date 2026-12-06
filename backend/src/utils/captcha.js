// CAPTCHA propio: imagen SVG con texto distorsionado que se verifica en el servidor.
// Cada captcha se puede usar una sola vez y vence a los 3 minutos.
import crypto from "crypto";

const captchas = new Map();
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0, O, 1, I para evitar confusiones

const aleatorio = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export const generaCaptcha = () => {
    const id = crypto.randomUUID();
    let texto = "";
    for (let i = 0; i < 5; i++) texto += LETRAS[aleatorio(0, LETRAS.length - 1)];

    captchas.set(id, { texto, expira: Date.now() + 3 * 60 * 1000 });

    // Limpieza de captchas vencidos
    for (const [clave, valor] of captchas) {
        if (valor.expira < Date.now()) captchas.delete(clave);
    }

    const letras = texto.split("").map((letra, i) => {
        const x = 18 + i * 26;
        const y = aleatorio(30, 38);
        const giro = aleatorio(-25, 25);
        return `<text x="${x}" y="${y}" font-size="28" font-family="Arial" font-weight="bold" fill="#0a6c6e" transform="rotate(${giro} ${x} ${y})">${letra}</text>`;
    }).join("");

    const lineas = Array.from({ length: 5 }, () =>
        `<line x1="${aleatorio(0, 150)}" y1="${aleatorio(0, 50)}" x2="${aleatorio(0, 150)}" y2="${aleatorio(0, 50)}" stroke="#12b5b5" stroke-width="1.5"/>`
    ).join("");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="50" viewBox="0 0 150 50"><rect width="150" height="50" fill="#e8f7f6"/>${lineas}${letras}</svg>`;

    return { id, svg };
};

// Devuelve true si la respuesta es correcta (y elimina el captcha: un solo uso)
export const verificaCaptcha = (id, respuesta) => {
    const captcha = captchas.get(id);
    captchas.delete(id);
    if (!captcha || captcha.expira < Date.now()) return false;
    return captcha.texto === String(respuesta || "").trim().toUpperCase();
};
