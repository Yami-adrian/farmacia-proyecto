import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, bs, descargaPdf } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function MiCuenta() {
    const { usuario, salir } = useAuth();
    const [compras, setCompras] = useState([]);
    const [error, setError] = useState("");
    const navegar = useNavigate();

    useEffect(() => {
        api("/ventas/mias").then(setCompras).catch(e => setError(e.message));
    }, []);

    const cerrar = async () => {
        await salir();
        navegar("/");
    };

    return (
        <section className="pagina">
            <h2>Mi cuenta</h2>
            <p><strong>{usuario.nombre}</strong><br />{usuario.email}</p>
            <button className="boton-secundario" onClick={cerrar}>CERRAR SESIÓN</button>

            <h3 style={{ marginTop: 25 }}>Mis compras</h3>
            {error && <p className="mensaje-error">{error}</p>}
            {compras.length === 0 && <p>Aún no realizaste compras.</p>}

            {compras.map(c => (
                <div className="item-carrito" key={c.id}>
                    <div>
                        <strong>Boleta N° {String(c.id).padStart(6, "0")}</strong>
                        <p>{c.fecha} · {bs(c.total)}</p>
                    </div>
                    <button className="boton-secundario" onClick={() => descargaPdf(`/ventas/${c.id}/pdf`, `boleta-${c.id}.pdf`)}>
                        PDF
                    </button>
                </div>
            ))}
        </section>
    );
}
