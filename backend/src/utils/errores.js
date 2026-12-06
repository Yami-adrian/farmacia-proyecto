// Error controlado: lleva un código HTTP y un mensaje para el cliente
export class ErrorHttp extends Error {
    constructor(estado, mensaje) {
        super(mensaje);
        this.estado = estado;
    }
}

// Envuelve los controladores async para que cualquier error llegue al manejador global
export const atrapar = (funcion) => (req, res, next) =>
    Promise.resolve(funcion(req, res, next)).catch(next);

export const rutaNoEncontrada = (req, res) => {
    res.status(404).json({ mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
};

// eslint-disable-next-line no-unused-vars
export const manejadorErrores = (err, req, res, next) => {
    if (err instanceof ErrorHttp) {
        return res.status(err.estado).json({ mensaje: err.message });
    }
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ mensaje: "JSON mal formado" });
    }
    if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ mensaje: "Ya existe un registro con ese valor" });
    }
    console.error("[ERROR]", err);
    res.status(500).json({ mensaje: "Error interno del servidor" });
};
