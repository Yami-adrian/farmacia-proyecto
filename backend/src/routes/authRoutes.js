import { Router } from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";
import { atrapar } from "../utils/errores.js";
import { validar } from "../middlewares/validar.js";
import { verificaToken } from "../middlewares/auth.js";
import {
    entregaCaptcha, registraUsuario, iniciaSesion, iniciaSesionGoogle,
    cierraSesion, perfil, solicitaRecuperacion, restablecePassword
} from "../controllers/authController.js";

const router = Router();

// Límite general contra ataques automáticos (además del bloqueo por 3 intentos)
router.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { mensaje: "Demasiadas solicitudes. Intenta más tarde." }
}));

const captchaReglas = [
    body("captchaId").notEmpty().withMessage("Falta el CAPTCHA"),
    body("captcha").trim().notEmpty().withMessage("Escribe el texto del CAPTCHA")
];

router.get("/captcha", atrapar(entregaCaptcha));

router.post("/registro", [
    body("nombre").trim().notEmpty().withMessage("El nombre no puede ir vacío")
        .isLength({ max: 100 }).withMessage("El nombre es demasiado largo"),
    body("email").trim().isEmail().withMessage("El correo no tiene un formato válido"),
    body("password").isLength({ min: 8, max: 72 }).withMessage("La contraseña debe tener entre 8 y 72 caracteres"),
    ...captchaReglas
], validar, atrapar(registraUsuario));

router.post("/login", [
    body("email").trim().isEmail().withMessage("El correo no tiene un formato válido"),
    body("password").notEmpty().withMessage("Escribe tu contraseña"),
    ...captchaReglas
], validar, atrapar(iniciaSesion));

router.post("/google", [
    body("credential").notEmpty().withMessage("Falta la credencial de Google")
], validar, atrapar(iniciaSesionGoogle));

router.post("/logout", verificaToken, atrapar(cierraSesion));
router.get("/perfil", verificaToken, atrapar(perfil));

router.post("/olvide", [
    body("email").trim().isEmail().withMessage("El correo no tiene un formato válido")
], validar, atrapar(solicitaRecuperacion));

router.post("/restablecer", [
    body("token").notEmpty().withMessage("Falta el token"),
    body("password").isLength({ min: 8, max: 72 }).withMessage("La contraseña debe tener entre 8 y 72 caracteres")
], validar, atrapar(restablecePassword));

export default router;
