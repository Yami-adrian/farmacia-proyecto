// Rutas públicas: medicamentos, packs y recomendador de síntomas
import { Router } from "express";
import { body } from "express-validator";
import { atrapar } from "../utils/errores.js";
import { validar } from "../middlewares/validar.js";
import { listaMedicamentos, listaCategorias, obtieneMedicamento } from "../controllers/medicamentosController.js";
import { listaPacks } from "../controllers/packsController.js";
import { listaSintomas, recomienda } from "../controllers/recomendadorController.js";

const router = Router();

router.get("/medicamentos", atrapar(listaMedicamentos));
router.get("/medicamentos/categorias", atrapar(listaCategorias));   // antes de /:id
router.get("/medicamentos/:id", atrapar(obtieneMedicamento));

router.get("/packs", atrapar(listaPacks));

router.get("/recomendador/sintomas", atrapar(listaSintomas));
router.post("/recomendador", [
    body("sintomas").isArray({ min: 1 }).withMessage("Selecciona al menos un síntoma"),
    body("sintomas.*").isInt({ min: 1 }).withMessage("Síntoma inválido"),
    body("dias").optional().isInt({ min: 0, max: 60 }).withMessage("Los días deben estar entre 0 y 60")
], validar, atrapar(recomienda));

export default router;
