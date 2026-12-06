// Compras: el servidor recalcula los precios y descuenta el stock dentro de una transacción
import pool from "../config/db.js";
import { ErrorHttp } from "../utils/errores.js";
import { generaBoleta } from "../pdf/boleta.js";

const redondea = (n) => Math.round(n * 100) / 100;

// POST /api/ventas   body: { items: [{ tipo, id, cantidad }], telefono, direccion, recetaConfirmada }
export const creaVenta = async (req, res) => {
    const { items, telefono = null, direccion = null, recetaConfirmada = false } = req.body;

    const conexion = await pool.getConnection();
    try {
        await conexion.beginTransaction();

        const detalles = [];
        let necesitaReceta = false;

        // Descuenta stock de un medicamento (bloquea la fila para evitar ventas simultáneas)
        const descuenta = async (idMed, cantidad) => {
            const [filas] = await conexion.query(
                "SELECT * FROM medicamentos WHERE id = ? AND activo = 1 FOR UPDATE", [idMed]
            );
            const med = filas[0];
            if (!med) throw new ErrorHttp(404, "Un producto del carrito ya no está disponible");
            if (med.stock < cantidad) {
                throw new ErrorHttp(409, `Stock insuficiente de ${med.nombre}`);
            }
            await conexion.query("UPDATE medicamentos SET stock = stock - ? WHERE id = ?", [cantidad, idMed]);
            if (med.requiere_receta) necesitaReceta = true;
            return med;
        };

        for (const item of items) {
            const cantidad = Number(item.cantidad);

            if (item.tipo === "medicamento") {
                const med = await descuenta(item.id, cantidad);
                detalles.push({
                    tipo: "medicamento", referencia_id: med.id, descripcion: med.nombre,
                    precio_unitario: Number(med.precio), cantidad,
                    subtotal: redondea(Number(med.precio) * cantidad)
                });
            } else {
                const [packs] = await conexion.query("SELECT * FROM packs WHERE id = ? AND activo = 1", [item.id]);
                const pack = packs[0];
                if (!pack) throw new ErrorHttp(404, "Un pack del carrito ya no está disponible");

                const [componentes] = await conexion.query("SELECT * FROM pack_items WHERE pack_id = ?", [pack.id]);
                let precioNormal = 0;
                for (const c of componentes) {
                    const med = await descuenta(c.medicamento_id, c.cantidad * cantidad);
                    precioNormal += Number(med.precio) * c.cantidad;
                }
                const precioPack = redondea(precioNormal * (1 - Number(pack.descuento) / 100));
                detalles.push({
                    tipo: "pack", referencia_id: pack.id, descripcion: pack.nombre,
                    precio_unitario: precioPack, cantidad, subtotal: redondea(precioPack * cantidad)
                });
            }
        }

        if (necesitaReceta && !recetaConfirmada) {
            throw new ErrorHttp(400, "Tu carrito incluye medicamentos con receta. Debes confirmar que tienes receta médica.");
        }

        const total = redondea(detalles.reduce((suma, d) => suma + d.subtotal, 0));

        const [venta] = await conexion.query(
            "INSERT INTO ventas (usuario_id, total, receta_confirmada, telefono, direccion) VALUES (?, ?, ?, ?, ?)",
            [req.usuario.id, total, necesitaReceta ? 1 : 0, telefono, direccion]
        );

        for (const d of detalles) {
            await conexion.query(
                `INSERT INTO detalle_ventas (venta_id, tipo, referencia_id, descripcion, precio_unitario, cantidad, subtotal)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [venta.insertId, d.tipo, d.referencia_id, d.descripcion, d.precio_unitario, d.cantidad, d.subtotal]
            );
        }

        await conexion.commit();
        res.status(201).json({ id: venta.insertId, total, mensaje: "Compra realizada correctamente" });
    } catch (error) {
        await conexion.rollback();
        throw error;
    } finally {
        conexion.release();
    }
};

// GET /api/ventas/mias
export const listaMisVentas = async (req, res) => {
    const [filas] = await pool.query(
        "SELECT id, total, fecha FROM ventas WHERE usuario_id = ? ORDER BY fecha DESC", [req.usuario.id]
    );
    res.json(filas);
};

// GET /api/ventas  (dueño: todas las ventas)
export const listaVentas = async (req, res) => {
    const [filas] = await pool.query(
        `SELECT v.id, v.total, v.fecha, u.nombre AS cliente, u.email
         FROM ventas v JOIN usuarios u ON u.id = v.usuario_id ORDER BY v.fecha DESC LIMIT 200`
    );
    res.json(filas);
};

// GET /api/ventas/:id/pdf  -> el cliente solo puede bajar sus propias boletas
export const descargaBoleta = async (req, res) => {
    const [ventas] = await pool.query(
        `SELECT v.*, u.nombre, u.email FROM ventas v JOIN usuarios u ON u.id = v.usuario_id WHERE v.id = ?`,
        [req.params.id]
    );
    const venta = ventas[0];
    if (!venta) throw new ErrorHttp(404, "Compra no encontrada");
    if (venta.usuario_id !== req.usuario.id && req.usuario.rol !== "dueno") {
        throw new ErrorHttp(403, "No puedes ver esta compra");
    }

    const [detalles] = await pool.query("SELECT * FROM detalle_ventas WHERE venta_id = ?", [venta.id]);
    generaBoleta(res, venta, detalles, { nombre: venta.nombre, email: venta.email });
};
