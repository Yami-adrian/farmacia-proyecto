import { useEffect, useState } from "react";
import { api, bs } from "../../api.js";

const VACIO = {
    nombre: "", descripcion: "", categoria: "", precio: "", stock: 0,
    stock_minimo: 5, requiere_receta: false, imagen: ""
};

// CRUD de medicamentos con ELIMINACIÓN LÓGICA: eliminar solo desactiva (activo = 0) y se puede restaurar
export default function MedicamentosAdmin() {
    const [lista, setLista] = useState([]);
    const [form, setForm] = useState(null);          // null = formulario cerrado
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    const carga = () => api("/admin/medicamentos").then(setLista).catch(e => setError(e.message));
    useEffect(() => { carga(); }, []);

    const abreEditar = (m) => setForm({ ...m, requiere_receta: m.requiere_receta === 1, imagen: m.imagen || "" });

    const guarda = async (evento) => {
        evento.preventDefault();
        try {
            setError("");
            const cuerpo = {
                ...form,
                precio: Number(form.precio),
                stock: Number(form.stock),
                stock_minimo: Number(form.stock_minimo)
            };
            if (form.id) {
                await api(`/admin/medicamentos/${form.id}`, { metodo: "PUT", cuerpo });
                setMensaje("Medicamento actualizado");
            } else {
                await api("/admin/medicamentos", { metodo: "POST", cuerpo });
                setMensaje("Medicamento creado");
            }
            setForm(null);
            carga();
        } catch (e) {
            setError(e.message);
        }
    };

    const elimina = async (m) => {
        if (!window.confirm(`¿Eliminar "${m.nombre}"? Podrás restaurarlo después.`)) return;
        try {
            await api(`/admin/medicamentos/${m.id}`, { metodo: "DELETE" });
            setMensaje("Medicamento eliminado");
            carga();
        } catch (e) { setError(e.message); }
    };

    const restaura = async (m) => {
        try {
            await api(`/admin/medicamentos/${m.id}/restaurar`, { metodo: "PATCH" });
            setMensaje("Medicamento restaurado");
            carga();
        } catch (e) { setError(e.message); }
    };

    const cambia = (campo, valor) => setForm(actual => ({ ...actual, [campo]: valor }));

    return (
        <>
            <div className="barra-acciones">
                <button className="boton" onClick={() => setForm({ ...VACIO })}>+ NUEVO MEDICAMENTO</button>
            </div>
            {mensaje && <p className="mensaje-ok">{mensaje}</p>}
            {error && <p className="mensaje-error">{error}</p>}

            <div className="tabla-scroll">
                <table className="tabla">
                    <thead>
                        <tr><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Receta</th><th>Estado</th><th></th></tr>
                    </thead>
                    <tbody>
                        {lista.map(m => (
                            <tr key={m.id} className={m.activo ? "" : "fila-eliminada"}>
                                <td>{m.nombre}</td>
                                <td>{m.categoria}</td>
                                <td>{bs(m.precio)}</td>
                                <td>{m.stock}</td>
                                <td>{m.requiere_receta ? "Sí" : "No"}</td>
                                <td>{m.activo ? "Activo" : "Eliminado"}</td>
                                <td className="acciones">
                                    {m.activo ? (
                                        <>
                                            <button className="boton-secundario" onClick={() => abreEditar(m)}>Editar</button>
                                            <button className="boton-peligro" onClick={() => elimina(m)}>Eliminar</button>
                                        </>
                                    ) : (
                                        <button className="boton-secundario" onClick={() => restaura(m)}>Restaurar</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {form && (
                <div className="modal visible" onClick={e => e.target === e.currentTarget && setForm(null)}>
                    <div className="modal-contenido">
                        <button className="cerrar" onClick={() => setForm(null)}>✕</button>
                        <h2>{form.id ? "Editar medicamento" : "Nuevo medicamento"}</h2>
                        <form className="formulario" onSubmit={guarda}>
                            <label>Nombre</label>
                            <input required maxLength={100} value={form.nombre} onChange={e => cambia("nombre", e.target.value)} />

                            <label>Descripción</label>
                            <input required maxLength={250} value={form.descripcion} onChange={e => cambia("descripcion", e.target.value)} />

                            <label>Categoría</label>
                            <input required maxLength={50} value={form.categoria} onChange={e => cambia("categoria", e.target.value)} />

                            <label>Precio (Bs.)</label>
                            <input type="number" step="0.01" min="0.01" required value={form.precio} onChange={e => cambia("precio", e.target.value)} />

                            <label>Stock</label>
                            <input type="number" min="0" required value={form.stock} onChange={e => cambia("stock", e.target.value)} />

                            <label>Stock mínimo</label>
                            <input type="number" min="0" required value={form.stock_minimo} onChange={e => cambia("stock_minimo", e.target.value)} />

                            <label>URL de la imagen (opcional)</label>
                            <input type="url" value={form.imagen} onChange={e => cambia("imagen", e.target.value)} />

                            <label className="check-receta">
                                <input type="checkbox" checked={form.requiere_receta} onChange={e => cambia("requiere_receta", e.target.checked)} />
                                Requiere receta médica
                            </label>

                            <button type="submit" className="boton">GUARDAR</button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
