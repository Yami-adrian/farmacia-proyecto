// Datos para el gráfico estadístico y el registro de accesos (solo dueño)
import pool from "../config/db.js";

// GET /api/reportes/estadisticas
export const estadisticas = async (req, res) => {
    const [ventasPorDia] = await pool.query(
        `SELECT DATE(fecha) AS dia, SUM(total) AS total, COUNT(*) AS cantidad
         FROM ventas WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
         GROUP BY DATE(fecha) ORDER BY dia`
    );

    const [masVendidos] = await pool.query(
        `SELECT descripcion AS nombre, SUM(cantidad) AS unidades
         FROM detalle_ventas GROUP BY descripcion ORDER BY unidades DESC LIMIT 6`
    );

    const [[resumen]] = await pool.query(
        `SELECT COALESCE(SUM(total), 0) AS ingresos, COUNT(*) AS compras FROM ventas`
    );
    const [[usuarios]] = await pool.query("SELECT COUNT(*) AS clientes FROM usuarios WHERE rol = 'cliente'");
    const [[bajos]] = await pool.query("SELECT COUNT(*) AS bajoStock FROM medicamentos WHERE activo = 1 AND stock <= stock_minimo");

    res.json({
        ventasPorDia: ventasPorDia.map(v => ({ dia: v.dia, total: Number(v.total), cantidad: v.cantidad })),
        masVendidos: masVendidos.map(p => ({ nombre: p.nombre, unidades: Number(p.unidades) })),
        ingresos: Number(resumen.ingresos),
        compras: resumen.compras,
        clientes: usuarios.clientes,
        bajoStock: bajos.bajoStock
    });
};

// GET /api/reportes/logs?limite=100
export const listaLogs = async (req, res) => {
    const limite = Math.min(Number(req.query.limite) || 100, 500);
    const [filas] = await pool.query(
        "SELECT id, email, ip, evento, navegador, fecha_hora FROM logs_acceso ORDER BY id DESC LIMIT ?", [limite]
    );
    res.json(filas);
};
