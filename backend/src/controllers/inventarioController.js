// Inventario de existencias: SOLO visible para la cuenta del dueño
import pool from "../config/db.js";
import { ErrorHttp } from "../utils/errores.js";
import { generaReporteInventario } from "../pdf/inventario.js";

// GET /api/inventario
export const listaInventario = async (req, res) => {
    const [filas] = await pool.query(
        `SELECT id, nombre, categoria, precio, stock, stock_minimo,
                CASE WHEN stock = 0 THEN 'agotado' WHEN stock <= stock_minimo THEN 'bajo' ELSE 'ok' END AS estado
         FROM medicamentos WHERE activo = 1 ORDER BY stock ASC, nombre`
    );
    res.json(filas);
};

// PATCH /api/inventario/:id   body: { stock, stock_minimo }
export const actualizaExistencias = async (req, res) => {
    const [existe] = await pool.query("SELECT id FROM medicamentos WHERE id = ? AND activo = 1", [req.params.id]);
    if (existe.length === 0) throw new ErrorHttp(404, "Medicamento no encontrado");

    const { stock, stock_minimo } = req.body;
    await pool.query(
        "UPDATE medicamentos SET stock = ?, stock_minimo = COALESCE(?, stock_minimo) WHERE id = ?",
        [stock, stock_minimo ?? null, req.params.id]
    );

    res.json({ mensaje: "Existencias actualizadas" });
};

// GET /api/inventario/pdf
export const reporteInventarioPdf = async (req, res) => {
    const [filas] = await pool.query("SELECT * FROM medicamentos WHERE activo = 1 ORDER BY nombre");
    generaReporteInventario(res, filas);
};
