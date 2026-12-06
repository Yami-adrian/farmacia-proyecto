// Registro de accesos: usuario, ip, evento, navegador, fecha y hora
import pool from "../config/db.js";

export const registraAcceso = async (req, { usuarioId = null, email, evento }) => {
    try {
        const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "desconocida")
            .toString().split(",")[0].trim();
        const navegador = (req.headers["user-agent"] || "desconocido").slice(0, 255);

        // La fecha y hora la pone MySQL (DEFAULT CURRENT_TIMESTAMP)
        await pool.query(
            "INSERT INTO logs_acceso (usuario_id, email, ip, evento, navegador) VALUES (?, ?, ?, ?, ?)",
            [usuarioId, email, ip, evento, navegador]
        );
    } catch (error) {
        // El log nunca debe impedir que el usuario use el sistema
        console.error("No se pudo registrar el acceso:", error.message);
    }
};
