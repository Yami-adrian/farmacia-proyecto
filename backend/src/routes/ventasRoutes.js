import { Router } from "express";
import { body } from "express-validator";
import { atrapar } from "../utils/errores.js";
import { validar } from "../middlewares/validar.js";
import { verificaToken, soloDueno } from "../middlewares/auth.js";
import { creaVenta, listaMisVentas, listaVentas, descargaBoleta } from "../controllers/ventasController.js";

const router = Router();
router.use(verificaToken);                       // todas requieren cuenta

router.post("/", [
    body("items").isArray({ min: 1 }).withMessage("El carrito está vacío"),
    body("items.*.tipo").isIn(["medicamento", "pack"]).withMessage("Tipo de producto inválido"),
    body("items.*.id").isInt({ min: 1 }).withMessage("Producto inválido"),
    body("items.*.cantidad").isInt({ min: 1, max: 50 }).withMessage("La cantidad debe estar entre 1 y 50"),
    body("telefono").optional({ values: "falsy" }).isNumeric().withMessage("El teléfono debe ser numérico")
        .isLength({ max: 20 }).withMessage("Teléfono demasiado largo"),
    body("direccion").optional({ values: "falsy" }).isLength({ max: 200 }).withMessage("Dirección demasiado larga")
], validar, atrapar(creaVenta));

router.get("/mias", atrapar(listaMisVentas));
router.get("/", soloDueno, atrapar(listaVentas));
router.get("/:id/pdf", atrapar(descargaBoleta));

export default router;
