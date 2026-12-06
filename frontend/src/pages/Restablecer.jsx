import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, nivelPassword } from "../api.js";
import PasswordStrength from "../components/PasswordStrength.jsx";

// Paso 2 de la recuperación: nueva contraseña usando el token del enlace
export default function Restablecer() {
    const { token } = useParams();
    const [password, setPassword] = useState("");
    const [repetir, setRepetir] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    const enviar = async (evento) => {
        evento.preventDefault();
        setError("");

        if (nivelPassword(password) === "débil") return setError("La contraseña es débil. Hazla más segura.");
        if (password !== repetir) return setError("Las contraseñas no coinciden");

        try {
            const datos = await api("/auth/restablecer", { metodo: "POST", cuerpo: { token, password } });
            setMensaje(datos.mensaje);
        } catch (e) {
            setError(e.message);
        }
    };

    return (
        <section className="pagina formulario">
            <h2>Nueva contraseña</h2>
            {mensaje ? (
                <div className="mensaje-ok">
                    <p>{mensaje}</p>
                    <Link to="/login" className="boton">IR A INICIAR SESIÓN</Link>
                </div>
            ) : (
                <form onSubmit={enviar}>
                    <label>Nueva contraseña</label>
                    <input type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} />
                    <PasswordStrength password={password} />

                    <label>Repetir contraseña</label>
                    <input type="password" required value={repetir} onChange={e => setRepetir(e.target.value)} />

                    {error && <p className="mensaje-error">{error}</p>}
                    <button type="submit" className="boton">GUARDAR CONTRASEÑA</button>
                </form>
            )}
        </section>
    );
}
