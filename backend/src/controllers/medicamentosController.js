// CRUD de medicamentos con ELIMINACIÓN LÓGICA (la columna "activo" pasa de 1 a 0)
import pool from "../config/db.js";
import { ErrorHttp } from "../utils/errores.js";

// ---------- Parte pública: el cliente NO ve el stock, solo si hay disponibilidad ----------

// GET /api/medicamentos?buscar=&categoria=
export const listaMedicamentos = async (req, res) => {
    const { buscar = "", categoria = "" } = req.query;

    let sql = `SELECT id, nombre, descripcion, categoria, precio, requiere_receta, imagen,
                      (stock > 0) AS disponible
               FROM medicamentos WHERE activo = 1`;
    const valores = [];

    if (buscar.trim()) {
        sql += " AND (nombre LIKE ? OR descripcion LIKE ?)";
        valores.push(`%${buscar.trim()}%`, `%${buscar.trim()}%`);
    }
    if (categoria.trim()) {
        sql += " AND categoria = ?";
        valores.push(categoria.trim());
    }

    const [filas] = await pool.query(sql + " ORDER BY nombre", valores);
    res.json(filas);
};

// GET /api/medicamentos/categorias
export const listaCategorias = async (req, res) => {
    const [filas] = await pool.query(
        "SELECT DISTINCT categoria FROM medicamentos WHERE activo = 1 ORDER BY categoria"
    );
    res.json(filas.map(f => f.categoria));
};

// GET /api/medicamentos/:id
export const obtieneMedicamento = async (req, res) => {
    const [filas] = await pool.query(
        `SELECT id, nombre, descripcion, categoria, precio, requiere_receta, imagen, (stock > 0) AS disponible
         FROM medicamentos WHERE id = ? AND activo = 1`,
        [req.params.id]
    );
    if (filas.length === 0) throw new ErrorHttp(404, "Medicamento no encontrado");
    res.json(filas[0]);
};

// ---------- Parte del dueño (incluye stock y registros eliminados) ----------

// GET /api/admin/medicamentos
export const listaMedicamentosAdmin = async (req, res) => {
    const [filas] = await pool.query("SELECT * FROM medicamentos ORDER BY activo DESC, nombre");
    res.json(filas);
};

// POST /api/admin/medicamentos
export const creaMedicamento = async (req, res) => {
    const { nombre, descripcion, categoria, precio, stock, stock_minimo, requiere_receta, imagen } = req.body;

    const [resultado] = await pool.query(
        `INSERT INTO medicamentos (nombre, descripcion, categoria, precio, stock, stock_minimo, requiere_receta, imagen)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [nombre.trim(), descripcion.trim(), categoria.trim(), precio, stock, stock_minimo ?? 5,
         requiere_receta ? 1 : 0, imagen || null]
    );

    const [filas] = await pool.query("SELECT * FROM medicamentos WHERE id = ?", [resultado.insertId]);
    res.status(201).json(filas[0]);
};

// PUT /api/admin/medicamentos/:id
export const actualizaMedicamento = async (req, res) => {
    const id = req.params.id;
    const [existe] = await pool.query("SELECT id FROM medicamentos WHERE id = ?", [id]);
    if (existe.length === 0) throw new ErrorHttp(404, "Medicamento no encontrado");

    const { nombre, descripcion, categoria, precio, stock, stock_minimo, requiere_receta, imagen } = req.body;

    await pool.query(
        `UPDATE medicamentos SET nombre = ?, descripcion = ?, categoria = ?, precio = ?, stock = ?,
         stock_minimo = ?, requiere_receta = ?, imagen = ? WHERE id = ?`,
        [nombre.trim(), descripcion.trim(), categoria.trim(), precio, stock, stock_minimo ?? 5,
         requiere_receta ? 1 : 0, imagen || null, id]
    );

    const [filas] = await pool.query("SELECT * FROM medicamentos WHERE id = ?", [id]);
    res.json(filas[0]);
};

// DELETE /api/admin/medicamentos/:id  -> eliminación LÓGICA: no se borra la fila, solo se desactiva
export const eliminaMedicamento = async (req, res) => {
    const id = req.params.id;
    const [existe] = await pool.query("SELECT id FROM medicamentos WHERE id = ? AND activo = 1", [id]);
    if (existe.length === 0) throw new ErrorHttp(404, "Medicamento no encontrado");

    await pool.query("UPDATE medicamentos SET activo = 0 WHERE id = ?", [id]);
    res.json({ mensaje: "Medicamento eliminado correctamente" });
};

// PATCH /api/admin/medicamentos/:id/restaurar
export const restauraMedicamento = async (req, res) => {
    const id = req.params.id;
    const [existe] = await pool.query("SELECT id FROM medicamentos WHERE id = ? AND activo = 0", [id]);
    if (existe.length === 0) throw new ErrorHttp(404, "Medicamento eliminado no encontrado");

    await pool.query("UPDATE medicamentos SET activo = 1 WHERE id = ?", [id]);
    res.json({ mensaje: "Medicamento restaurado correctamente" });
};
