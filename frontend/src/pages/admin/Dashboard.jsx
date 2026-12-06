import { useEffect, useState } from "react";
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from "recharts";
import { api, bs } from "../../api.js";

const COLORES = ["#12b5b5", "#079b9e", "#f2994a", "#eb5757", "#9b51e0", "#2d9cdb"];

// Gráficos estadísticos: ventas por día y productos más vendidos
export default function Dashboard() {
    const [datos, setDatos] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        api("/admin/estadisticas").then(setDatos).catch(e => setError(e.message));
    }, []);

    if (error) return <p className="mensaje-error">{error}</p>;
    if (!datos) return <p className="nota">Cargando estadísticas...</p>;

    return (
        <>
            <div className="tarjetas">
                <div className="tarjeta"><span>Ingresos totales</span><strong>{bs(datos.ingresos)}</strong></div>
                <div className="tarjeta"><span>Compras</span><strong>{datos.compras}</strong></div>
                <div className="tarjeta"><span>Clientes</span><strong>{datos.clientes}</strong></div>
                <div className={`tarjeta ${datos.bajoStock > 0 ? "tarjeta-alerta" : ""}`}>
                    <span>Productos con stock bajo</span><strong>{datos.bajoStock}</strong>
                </div>
            </div>

            <h3>Ventas de los últimos 30 días (Bs.)</h3>
            {datos.ventasPorDia.length === 0 ? <p>Todavía no hay ventas.</p> : (
                <div className="grafico">
                    <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={datos.ventasPorDia}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="dia" tick={{ fontSize: 11 }} />
                            <YAxis tick={{ fontSize: 11 }} />
                            <Tooltip formatter={(valor) => bs(valor)} />
                            <Bar dataKey="total" name="Total vendido" fill="#12b5b5" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}

            <h3>Productos más vendidos (unidades)</h3>
            {datos.masVendidos.length === 0 ? <p>Todavía no hay ventas.</p> : (
                <div className="grafico">
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={datos.masVendidos} dataKey="unidades" nameKey="nombre" outerRadius={95} label>
                                {datos.masVendidos.map((_, i) => <Cell key={i} fill={COLORES[i % COLORES.length]} />)}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            )}
        </>
    );
}
