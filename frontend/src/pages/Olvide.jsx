import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

// Paso 1 de la recuperación: se pide el correo y se envía un enlace con token
export default function Olvide() {
    const [email, setEmail] = useState("");
    const [respuesta, setRespuesta] = useState(null);
    const [error, setError] = useState("");

    const enviar = async (evento) => {
        evento.preventDefault();
        try {
            setError("");
            setRespuesta(await api("/auth/olvide", { metodo: "POST", cuerpo: { email } }));
        } catch (e) {
            setError(e.message);
        }
    };

    return (
        <section className="pagina formulario">
            <h2>Recuperar contraseña</h2>
            <form onSubmit={enviar}>
                <label>Correo de tu cuenta</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} />
                {error && <p className="mensaje-error">{error}</p>}
                <button type="submit" className="boton">ENVIAR ENLACE</button>
            </form>

            {respuesta && (
                <div className="mensaje-ok">
                    <p>{respuesta.mensaje}</p>
                    {respuesta.enlaceDemo && (
                        <p className="nota">Modo demostración: <a href={respuesta.enlaceDemo}>abrir enlace de recuperación</a></p>
                    )}
                </div>
            )}

            <p className="enlaces-form"><Link to="/login">Volver a iniciar sesión</Link></p>
        </section>
    );
}
