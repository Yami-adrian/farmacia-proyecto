// Registro, login (con CAPTCHA y bloqueo), Google, logout y recuperación de contraseña
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import pool from "../config/db.js";
import { ErrorHttp } from "../utils/errores.js";
import { nivelPassword } from "../utils/password.js";
import { generaCaptcha, verificaCaptcha } from "../utils/captcha.js";
import { registraAcceso } from "../utils/logAcceso.js";
import { enviaCorreoRecuperacion } from "../utils/correo.js";

const MAX_INTENTOS = 3;        // intentos permitidos antes del bloqueo
const BLOQUEO_MINUTOS = 5;     // tiempo de bloqueo

const creaToken = (usuario) =>
    jwt.sign(
        { id: usuario.id, rol: usuario.rol, nombre: usuario.nombre },
        process.env.JWT_SECRET,
        { expiresIn: "4h" }
    );

const datosUsuario = (usuario) => ({
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol
});

const exigePasswordSegura = (password) => {
    if (nivelPassword(password) === "débil") {
        throw new ErrorHttp(
            400,
            "La contraseña es débil. Usa mínimo 8 caracteres con mayúsculas, minúsculas, números y símbolos."
        );
    }
};

// GET /api/auth/captcha
export const entregaCaptcha = async (req, res) => {
    res.json(generaCaptcha());
};

// POST /api/auth/registro
export const registraUsuario = async (req, res) => {
    const { nombre, email, password, captchaId, captcha } = req.body;

    if (!verificaCaptcha(captchaId, captcha)) {
        throw new ErrorHttp(400, "El CAPTCHA es incorrecto o venció");
    }
    exigePasswordSegura(password);

    const [existe] = await pool.query("SELECT id FROM usuarios WHERE email = ?", [email]);
    if (existe.length > 0) {
        throw new ErrorHttp(409, "Ya existe una cuenta con ese correo");
    }

    // La contraseña se guarda encriptada (bcrypt), nunca en texto plano
    const hash = await bcrypt.hash(password, 10);
    const [resultado] = await pool.query(
        "INSERT INTO usuarios (nombre, email, password_hash) VALUES (?, ?, ?)",
        [nombre.trim(), email.toLowerCase(), hash]
    );

    const usuario = { id: resultado.insertId, nombre: nombre.trim(), email: email.toLowerCase(), rol: "cliente" };
    await registraAcceso(req, { usuarioId: usuario.id, email: usuario.email, evento: "ingreso" });

    res.status(201).json({ token: creaToken(usuario), usuario: datosUsuario(usuario) });
};

// POST /api/auth/login
export const iniciaSesion = async (req, res) => {
    const { email, password, captchaId, captcha } = req.body;

    if (!verificaCaptcha(captchaId, captcha)) {
        throw new ErrorHttp(400, "El CAPTCHA es incorrecto o venció");
    }

    const [filas] = await pool.query(
        `SELECT *, GREATEST(TIMESTAMPDIFF(SECOND, NOW(), bloqueado_hasta), 0) AS segundos_bloqueo
         FROM usuarios WHERE email = ? AND activo = 1`,
        [email.toLowerCase()]
    );
    const usuario = filas[0];

    if (!usuario) {
        await registraAcceso(req, { email, evento: "intento_fallido" });
        throw new ErrorHttp(401, "Correo o contraseña incorrectos");
    }

    // Cuenta bloqueada temporalmente
    if (usuario.segundos_bloqueo > 0) {
        const minutos = Math.ceil(usuario.segundos_bloqueo / 60);
        throw new ErrorHttp(423, `Cuenta bloqueada por demasiados intentos. Intenta de nuevo en ${minutos} minuto(s).`);
    }

    if (!usuario.password_hash) {
        throw new ErrorHttp(400, "Esta cuenta usa Google. Ingresa con el botón de Google.");
    }

    const correcta = await bcrypt.compare(password, usuario.password_hash);

    if (!correcta) {
        const intentos = usuario.intentos_fallidos + 1;

        if (intentos >= MAX_INTENTOS) {
            await pool.query(
                "UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = DATE_ADD(NOW(), INTERVAL ? MINUTE) WHERE id = ?",
                [BLOQUEO_MINUTOS, usuario.id]
            );
            await registraAcceso(req, { usuarioId: usuario.id, email: usuario.email, evento: "bloqueo" });
            throw new ErrorHttp(423, `Superaste ${MAX_INTENTOS} intentos. Cuenta bloqueada por ${BLOQUEO_MINUTOS} minutos.`);
        }

        await pool.query("UPDATE usuarios SET intentos_fallidos = ? WHERE id = ?", [intentos, usuario.id]);
        await registraAcceso(req, { usuarioId: usuario.id, email: usuario.email, evento: "intento_fallido" });
        throw new ErrorHttp(401, `Correo o contraseña incorrectos. Intentos restantes: ${MAX_INTENTOS - intentos}`);
    }

    // Ingreso correcto: se reinician los intentos
    await pool.query("UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = NULL WHERE id = ?", [usuario.id]);
    await registraAcceso(req, { usuarioId: usuario.id, email: usuario.email, evento: "ingreso" });

    res.json({ token: creaToken(usuario), usuario: datosUsuario(usuario) });
};

// POST /api/auth/google  (recibe el "credential" que entrega Google Identity Services)
export const iniciaSesionGoogle = async (req, res) => {
    if (!process.env.GOOGLE_CLIENT_ID) {
        throw new ErrorHttp(503, "El inicio de sesión con Google no está configurado");
    }

    const cliente = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    let datos;
    try {
        const ticket = await cliente.verifyIdToken({
            idToken: req.body.credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        datos = ticket.getPayload();
    } catch {
        throw new ErrorHttp(401, "No se pudo validar la cuenta de Google");
    }

    if (!datos.email_verified) {
        throw new ErrorHttp(401, "El correo de Google no está verificado");
    }

    const email = datos.email.toLowerCase();
    const [filas] = await pool.query("SELECT * FROM usuarios WHERE email = ? AND activo = 1", [email]);
    let usuario = filas[0];

    if (!usuario) {
        const [resultado] = await pool.query(
            "INSERT INTO usuarios (nombre, email, google_id) VALUES (?, ?, ?)",
            [datos.name || email, email, datos.sub]
        );
        usuario = { id: resultado.insertId, nombre: datos.name || email, email, rol: "cliente" };
    }

    await registraAcceso(req, { usuarioId: usuario.id, email, evento: "ingreso" });
    res.json({ token: creaToken(usuario), usuario: datosUsuario(usuario) });
};

// POST /api/auth/logout
export const cierraSesion = async (req, res) => {
    const [filas] = await pool.query("SELECT email FROM usuarios WHERE id = ?", [req.usuario.id]);
    await registraAcceso(req, { usuarioId: req.usuario.id, email: filas[0]?.email || "desconocido", evento: "salida" });
    res.json({ mensaje: "Sesión cerrada" });
};

// GET /api/auth/perfil
export const perfil = async (req, res) => {
    const [filas] = await pool.query(
        "SELECT id, nombre, email, rol FROM usuarios WHERE id = ? AND activo = 1", [req.usuario.id]
    );
    if (filas.length === 0) throw new ErrorHttp(404, "Usuario no encontrado");
    res.json(filas[0]);
};

// POST /api/auth/olvide  -> envía un enlace con un token de un solo uso (vence en 30 minutos)
export const solicitaRecuperacion = async (req, res) => {
    const email = req.body.email.toLowerCase();
    const [filas] = await pool.query(
        "SELECT id FROM usuarios WHERE email = ? AND activo = 1 AND password_hash IS NOT NULL", [email]
    );

    const respuesta = { mensaje: "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña." };

    if (filas.length > 0) {
        const token = crypto.randomBytes(32).toString("hex");
        // En la base solo se guarda el hash del token
        const hashToken = crypto.createHash("sha256").update(token).digest("hex");

        await pool.query(
            "UPDATE usuarios SET token_recuperacion = ?, token_expira = DATE_ADD(NOW(), INTERVAL 30 MINUTE) WHERE id = ?",
            [hashToken, filas[0].id]
        );

        const enlace = `${process.env.FRONTEND_URL || "http://localhost:5173"}/restablecer/${token}`;
        await enviaCorreoRecuperacion(email, enlace);

        if (process.env.MODO_DEMO === "true") respuesta.enlaceDemo = enlace;
    }

    // Misma respuesta exista o no el correo (evita revelar qué correos están registrados)
    res.json(respuesta);
};

// POST /api/auth/restablecer
export const restablecePassword = async (req, res) => {
    const { token, password } = req.body;
    exigePasswordSegura(password);

    const hashToken = crypto.createHash("sha256").update(token).digest("hex");
    const [filas] = await pool.query(
        "SELECT id, email FROM usuarios WHERE token_recuperacion = ? AND token_expira > NOW()", [hashToken]
    );
    if (filas.length === 0) {
        throw new ErrorHttp(400, "El enlace no es válido o ya venció");
    }

    const hash = await bcrypt.hash(password, 10);
    await pool.query(
        `UPDATE usuarios SET password_hash = ?, token_recuperacion = NULL, token_expira = NULL,
         intentos_fallidos = 0, bloqueado_hasta = NULL WHERE id = ?`,
        [hash, filas[0].id]
    );

    await registraAcceso(req, { usuarioId: filas[0].id, email: filas[0].email, evento: "recuperacion" });
    res.json({ mensaje: "Contraseña actualizada. Ya puedes iniciar sesión." });
};

// Crea la cuenta del dueño al iniciar el servidor si todavía no existe
export const aseguraDueno = async () => {
    const [filas] = await pool.query("SELECT id FROM usuarios WHERE rol = 'dueno' LIMIT 1");
    if (filas.length > 0) return;

    const email = (process.env.DUENO_EMAIL || "dueno@saludvital.com").toLowerCase();
    const password = process.env.DUENO_PASSWORD || "Dueno#2026";
    const hash = await bcrypt.hash(password, 10);

    await pool.query(
        "INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, 'dueno')",
        [process.env.DUENO_NOMBRE || "Dueño Farmacia", email, hash]
    );
    console.log(`Cuenta del dueño creada: ${email}`);
};
