// Autenticación (JWT) y permisos por rol
import jwt from "jsonwebtoken";
import { ErrorHttp } from "../utils/errores.js";

export const verificaToken = (req, res, next) => {
    const cabecera = req.headers.authorization || "";
    const token = cabecera.startsWith("Bearer ") ? cabecera.slice(7) : null;

    if (!token) throw new ErrorHttp(401, "Debes iniciar sesión");

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        throw new ErrorHttp(401, "Sesión inválida o vencida");
    }
};

// Solo la cuenta del dueño puede ver el inventario y los reportes
export const soloDueno = (req, res, next) => {
    if (req.usuario?.rol !== "dueno") {
        throw new ErrorHttp(403, "Acceso solo para el dueño de la farmacia");
    }
    next();
};
