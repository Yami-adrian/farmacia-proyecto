import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, nivelPassword } from "../api.js";
import CampoPassword from "../components/CampoPassword.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import Captcha from "../components/Captcha.jsx";
import PasswordStrength from "../components/PasswordStrength.jsx";
import GoogleBoton from "../components/GoogleBoton.jsx";

export default function Registro() {
    const [nombre, setNombre] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [repetir, setRepetir] = useState("");
    const [captcha, setCaptcha] = useState({ id: "", texto: "" });
    const [recarga, setRecarga] = useState(0);
    const [error, setError] = useState("");
    const { ingresa } = useAuth();
    const navegar = useNavigate();

    const enviar = async (evento) => {
        evento.preventDefault();
        setError("");

        if (nivelPassword(password) === "débil") {
            return setError("La contraseña es débil. Hazla más segura.");
        }
        if (password !== repetir) {
            return setError("Las contraseñas no coinciden");
        }

        try {
            const datos = await api("/auth/registro", {
                metodo: "POST",
                cuerpo: { nombre, email, password, captchaId: captcha.id, captcha: captcha.texto }
            });
            ingresa(datos);
            navegar("/", { replace: true });
        } catch (e) {
            setError(e.message);
            setRecarga(n => n + 1);
        }
    };

    return (
        <section className="pagina formulario">
            <h2>Crear cuenta</h2>
            <form onSubmit={enviar}>
                <label>Nombre completo</label>
                <input required maxLength={100} value={nombre} onChange={e => setNombre(e.target.value)} />

                <label>Correo electrónico</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} />

                <label>Contraseña</label>

                <CampoPassword
    minLength={8}
    value={password}
    onChange={e => setPassword(e.target.value)}
/>

<PasswordStrength password={password} />

<label>Repetir contraseña</label>

<CampoPassword
    value={repetir}
    onChange={e => setRepetir(e.target.value)}
/>

                <Captcha valor={captcha.texto} onChange={setCaptcha} recarga={recarga} />

                {error && <p className="mensaje-error">{error}</p>}
                <button type="submit" className="boton">CREAR CUENTA</button>
            </form>

            <p className="separador">o</p>
            <GoogleBoton alIngresar={() => navegar("/", { replace: true })} alFallar={setError} />

            <p className="enlaces-form">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
        </section>
    );
}
