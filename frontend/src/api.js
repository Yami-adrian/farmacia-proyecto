// Comunicación con el backend (fetch + token JWT)
const BASE = import.meta.env.VITE_API_URL || "/api";

export const api = async (ruta, { metodo = "GET", cuerpo, blob = false } = {}) => {
    const headers = {};
    const token = localStorage.getItem("token");

    if (token) headers.Authorization = `Bearer ${token}`;
    if (cuerpo) headers["Content-Type"] = "application/json";

    const respuesta = await fetch(BASE + ruta, {
        method: metodo,
        headers,
        body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });

    if (!respuesta.ok) {
        const datos = await respuesta.json().catch(() => ({}));
        const error = new Error(datos.mensaje || "Error del servidor");
        error.estado = respuesta.status;
        throw error;
    }

    return blob ? respuesta.blob() : respuesta.json();
};

// Descarga un PDF protegido (necesita el token, por eso no es un simple enlace)
export const descargaPdf = async (ruta, nombreArchivo) => {
    const archivo = await api(ruta, { blob: true });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombreArchivo;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
};

export const bs = (numero) => "Bs. " + Number(numero).toFixed(2).replace(".", ",");

// Misma regla que el backend: débil, intermedio o fuerte
export const nivelPassword = (password = "") => {
    const tipos = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter(r => r.test(password)).length;
    if (password.length >= 10 && tipos === 4) return "fuerte";
    if (password.length >= 8 && tipos >= 3) return "intermedio";
    return "débil";
};
