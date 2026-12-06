// Packs de medicamentos por enfermedad (ej. gripe, amígdalas, tos)
import pool from "../config/db.js";
import { ErrorHttp } from "../utils/errores.js";

// Arma los packs con sus productos y calcula el precio con descuento
export const armaPacks = async (condicion, valores = []) => {
    const [packs] = await pool.query(`SELECT * FROM packs WHERE ${condicion} ORDER BY id`, valores);
    if (packs.length === 0) return [];

    const [items] = await pool.query(
        `SELECT pi.pack_id, pi.cantidad, m.id AS medicamento_id, m.nombre, m.precio, m.requiere_receta, m.stock
         FROM pack_items pi JOIN medicamentos m ON m.id = pi.medicamento_id
         WHERE pi.pack_id IN (?)`,
        [packs.map(p => p.id)]
    );

    return packs.map(pack => {
        const productos = items.filter(i => i.pack_id === pack.id);
        const precioNormal = productos.reduce((suma, i) => suma + Number(i.precio) * i.cantidad, 0);
        const precio = Math.round(precioNormal * (1 - Number(pack.descuento) / 100) * 100) / 100;

        return {
            id: pack.id,
            nombre: pack.nombre,
            enfermedad: pack.enfermedad,
            descripcion: pack.descripcion,
            descuento: Number(pack.descuento),
            activo: pack.activo,
            precioNormal: Math.round(precioNormal * 100) / 100,
            precio,
            requiereReceta: productos.some(i => i.requiere_receta),
            disponible: productos.every(i => i.stock >= i.cantidad),
            productos: productos.map(i => ({ id: i.medicamento_id, nombre: i.nombre, cantidad: i.cantidad }))
        };
    });
};

// GET /api/packs
export const listaPacks = async (req, res) => {
    res.json(await armaPacks("activo = 1"));
};

// GET /api/admin/packs  (dueño: incluye los desactivados)
export const listaPacksAdmin = async (req, res) => {
    res.json(await armaPacks("1 = 1"));
};

// DELETE /api/admin/packs/:id  -> eliminación lógica
export const eliminaPack = async (req, res) => {
    const [existe] = await pool.query("SELECT id FROM packs WHERE id = ? AND activo = 1", [req.params.id]);
    if (existe.length === 0) throw new ErrorHttp(404, "Pack no encontrado");

    await pool.query("UPDATE packs SET activo = 0 WHERE id = ?", [req.params.id]);
    res.json({ mensaje: "Pack eliminado correctamente" });
};

// PATCH /api/admin/packs/:id/restaurar
export const restauraPack = async (req, res) => {
    const [existe] = await pool.query("SELECT id FROM packs WHERE id = ? AND activo = 0", [req.params.id]);
    if (existe.length === 0) throw new ErrorHttp(404, "Pack eliminado no encontrado");

    await pool.query("UPDATE packs SET activo = 1 WHERE id = ?", [req.params.id]);
    res.json({ mensaje: "Pack restaurado correctamente" });
};
