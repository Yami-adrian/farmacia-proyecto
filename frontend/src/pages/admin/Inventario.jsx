import { useEffect, useState } from "react";
import { api, bs, descargaPdf } from "../../api.js";

// Inventario de existencias: solo lo ve la cuenta del dueño
export default function Inventario() {
    const [filas, setFilas] = useState([]);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    const carga = () => api("/admin/inventario").then(setFilas).catch(e => setError(e.message));
    useEffect(() => { carga(); }, []);

    const edita = (id, campo, valor) => {
        setFilas(actuales => actuales.map(f => f.id === id ? { ...f, [campo]: valor } : f));
    };

    const guarda = async (fila) => {
        try {
            setError("");
            await api(`/admin/inventario/${fila.id}`, {
                metodo: "PATCH",
                cuerpo: { stock: Number(fila.stock), stock_minimo: Number(fila.stock_minimo) }
            });
            setMensaje(`Existencias de ${fila.nombre} actualizadas`);
            carga();
        } catch (e) {
            setError(e.message);
        }
    };

    return (
        <>
            <div className="barra-acciones">
                <button className="boton" onClick={() => descargaPdf("/admin/inventario/pdf", "inventario.pdf")}>
                    DESCARGAR REPORTE PDF
                </button>
            </div>
            {mensaje && <p className="mensaje-ok">{mensaje}</p>}
            {error && <p className="mensaje-error">{error}</p>}

            <div className="tabla-scroll">
                <table className="tabla">
                    <thead>
                        <tr><th>Medicamento</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Mínimo</th><th>Estado</th><th></th></tr>
                    </thead>
                    <tbody>
                        {filas.map(f => (
                            <tr key={f.id}>
                                <td>{f.nombre}</td>
                                <td>{f.categoria}</td>
                                <td>{bs(f.precio)}</td>
                                <td><input type="number" min="0" value={f.stock} onChange={e => edita(f.id, "stock", e.target.value)} /></td>
                                <td><input type="number" min="0" value={f.stock_minimo} onChange={e => edita(f.id, "stock_minimo", e.target.value)} /></td>
                                <td><span className={`estado estado-${f.estado}`}>{f.estado}</span></td>
                                <td><button className="boton-secundario" onClick={() => guarda(f)}>Guardar</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
