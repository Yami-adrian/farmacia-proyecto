// Rutas del DUEÑO: CRUD de medicamentos, packs, inventario, estadísticas y logs
import { Router } from "express";
import { body } from "express-validator";
import { atrapar } from "../utils/errores.js";
import { validar } from "../middlewares/validar.js";
import { verificaToken, soloDueno } from "../middlewares/auth.js";
import {
    listaMedicamentosAdmin, creaMedicamento, actualizaMedicamento,
    eliminaMedicamento, restauraMedicamento
} from "../controllers/medicamentosController.js";
import { listaPacksAdmin, eliminaPack, restauraPack } from "../controllers/packsController.js";
import { listaInventario, actualizaExistencias, reporteInventarioPdf } from "../controllers/inventarioController.js";
import { estadisticas, listaLogs } from "../controllers/reportesController.js";

const router = Router();
router.use(verificaToken, soloDueno);            // permisos: solo rol "dueno"

const reglasMedicamento = [
    body("nombre").trim().notEmpty().withMessage("El nombre no puede ir vacío").isLength({ max: 100 }),
    body("descripcion").trim().notEmpty().withMessage("La descripción no puede ir vacía").isLength({ max: 250 }),
    body("categoria").trim().notEmpty().withMessage("La categoría no puede ir vacía").isLength({ max: 50 }),
    body("precio").isFloat({ gt: 0 }).withMessage("El precio debe ser un número mayor a 0"),
    body("stock").isInt({ min: 0 }).withMessage("El stock debe ser un entero mayor o igual a 0"),
    body("stock_minimo").optional().isInt({ min: 0 }).withMessage("El stock mínimo debe ser un entero mayor o igual a 0"),
    body("imagen").optional({ values: "falsy" }).isURL().withMessage("La imagen debe ser una URL válida")
];

router.get("/medicamentos", atrapar(listaMedicamentosAdmin));
router.post("/medicamentos", reglasMedicamento, validar, atrapar(creaMedicamento));
router.put("/medicamentos/:id", reglasMedicamento, validar, atrapar(actualizaMedicamento));
router.delete("/medicamentos/:id", atrapar(eliminaMedicamento));
router.patch("/medicamentos/:id/restaurar", atrapar(restauraMedicamento));

router.get("/packs", atrapar(listaPacksAdmin));
router.delete("/packs/:id", atrapar(eliminaPack));
router.patch("/packs/:id/restaurar", atrapar(restauraPack));

router.get("/inventario", atrapar(listaInventario));
router.get("/inventario/pdf", atrapar(reporteInventarioPdf));    // antes de /:id
router.patch("/inventario/:id", [
    body("stock").isInt({ min: 0 }).withMessage("El stock debe ser un entero mayor o igual a 0"),
    body("stock_minimo").optional().isInt({ min: 0 }).withMessage("El stock mínimo debe ser un entero mayor o igual a 0")
], validar, atrapar(actualizaExistencias));

router.get("/estadisticas", atrapar(estadisticas));
router.get("/logs", atrapar(listaLogs));

export default router;
