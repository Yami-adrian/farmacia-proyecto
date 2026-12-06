import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import CampoPassword from "../components/CampoPassword.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import Captcha from "../components/Captcha.jsx";
import GoogleBoton from "../components/GoogleBoton.jsx";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [captcha, setCaptcha] = useState({ id: "", texto: "" });
    const [recarga, setRecarga] = useState(0);
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);
    const { ingresa } = useAuth();
    const navegar = useNavigate();
    const ubicacion = useLocation();

    const entrar = (usuario) => {
        navegar(usuario.rol === "dueno" ? "/panel" : ubicacion.state?.desde || "/", { replace: true });
    };

    const enviar = async (evento) => {
        evento.preventDefault();
        setError("");
        setEnviando(true);
        try {
            const datos = await api("/auth/login", {
                metodo: "POST",
                cuerpo: { email, password, captchaId: captcha.id, captcha: captcha.texto }
            });
            ingresa(datos);
            entrar(datos.usuario);
        } catch (e) {
            setError(e.message);
            setRecarga(n => n + 1);     // el CAPTCHA es de un solo uso: se pide uno nuevo
        } finally {
            setEnviando(false);
        }
    };

    return (
        <section className="pagina formulario">
            <h2>Iniciar sesión</h2>
            <form onSubmit={enviar}>
                <label>Correo electrónico</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="tu@correo.com" />

                <label>Contraseña</label>
                <CampoPassword value={password}onChange={e => setPassword(e.target.value)}
/>
                <Captcha valor={captcha.texto} onChange={setCaptcha} recarga={recarga} />

                {error && <p className="mensaje-error">{error}</p>}
                <button type="submit" className="boton" disabled={enviando}>INGRESAR</button>
            </form>

            <p className="separador">o</p>
            <GoogleBoton alIngresar={entrar} alFallar={setError} />

            <p className="enlaces-form">
                <Link to="/olvide">¿Olvidaste tu contraseña?</Link><br />
                ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
            </p>
        </section>
    );
}
