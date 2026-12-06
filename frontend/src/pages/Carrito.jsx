import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, bs, descargaPdf } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";

export default function Carrito() {
    const { items, cambiaCantidad, quita, vacia, total, hayReceta } = useCarrito();
    const { usuario } = useAuth();
    const navegar = useNavigate();

    const [telefono, setTelefono] = useState("");
    const [direccion, setDireccion] = useState("");
    const [receta, setReceta] = useState(false);
    const [error, setError] = useState("");
    const [compra, setCompra] = useState(null);
    const [enviando, setEnviando] = useState(false);

    const comprar = async () => {
        if (!usuario) {
            // Para comprar se necesita cuenta (Google o creada en el sitio)
            return navegar("/login", { state: { desde: "/carrito" } });
        }
        if (hayReceta && !receta) {
            return setError("Debes confirmar que tienes receta médica para los medicamentos que la requieren.");
        }

        try {
            setError("");
            setEnviando(true);
            const datos = await api("/ventas", {
                metodo: "POST",
                cuerpo: {
                    items: items.map(i => ({ tipo: i.tipo, id: i.id, cantidad: i.cantidad })),
                    telefono, direccion, recetaConfirmada: receta
                }
            });
            setCompra(datos);
            vacia();
            // Al realizar la compra se genera el PDF con toda la información
            await descargaPdf(`/ventas/${datos.id}/pdf`, `boleta-${datos.id}.pdf`);
        } catch (e) {
            setError(e.message);
        } finally {
            setEnviando(false);
        }
    };

    if (compra) {
        return (
            <section className="pagina">
                <div className="mensaje-ok">
                    <h2>¡Compra realizada!</h2>
                    <p>Total pagado: <strong>{bs(compra.total)}</strong></p>
                    <p>Se descargó tu boleta en PDF.</p>
                    <button className="boton" onClick={() => descargaPdf(`/ventas/${compra.id}/pdf`, `boleta-${compra.id}.pdf`)}>
                        DESCARGAR PDF OTRA VEZ
                    </button>
                    <p className="enlaces-form"><Link to="/mi-cuenta">Ver mis compras</Link></p>
                </div>
            </section>
        );
    }

    return (
        <section className="pagina">
            <h2>Mi carrito</h2>

            {items.length === 0 ? (
                <p>Tu carrito está vacío. <Link to="/medicinas">Ver medicinas</Link></p>
            ) : (
                <>
                    {items.map(i => (
                        <div className="item-carrito" key={`${i.tipo}-${i.id}`}>
                            <div>
                                <strong>{i.nombre}</strong> {i.tipo === "pack" && <small>(pack)</small>}
                                <p>{bs(i.precio)} c/u · Subtotal: {bs(i.precio * i.cantidad)}</p>
                                {i.requiereReceta && <span className="etiqueta-receta">Requiere receta</span>}
                            </div>
                            <div className="cantidad">
                                <button onClick={() => cambiaCantidad(i.tipo, i.id, i.cantidad - 1)}>−</button>
                                <span>{i.cantidad}</span>
                                <button onClick={() => cambiaCantidad(i.tipo, i.id, i.cantidad + 1)}>+</button>
                                <button className="quitar" onClick={() => quita(i.tipo, i.id)}>Eliminar</button>
                            </div>
                        </div>
                    ))}

                    <h3 id="total">Total: {bs(total)}</h3>

                    <div className="formulario">
                        <label>Teléfono (opcional)</label>
                        <input type="tel" value={telefono} onChange={e => setTelefono(e.target.value.replace(/\D/g, ""))} maxLength={20} />

                        <label>Dirección de entrega (opcional)</label>
                        <input value={direccion} onChange={e => setDireccion(e.target.value)} maxLength={200} />

                        {hayReceta && (
                            <label className="check-receta">
                                <input type="checkbox" checked={receta} onChange={e => setReceta(e.target.checked)} />
                                Declaro contar con receta médica vigente para los medicamentos que la requieren.
                            </label>
                        )}

                        {error && <p className="mensaje-error">{error}</p>}
                        {!usuario && <p className="nota">Debes iniciar sesión o crear una cuenta para comprar.</p>}

                        <button className="boton" disabled={enviando} onClick={comprar}>
                            {usuario ? "COMPRAR Y GENERAR PDF" : "INICIAR SESIÓN PARA COMPRAR"}
                        </button>
                    </div>
                </>
            )}
        </section>
    );
}
