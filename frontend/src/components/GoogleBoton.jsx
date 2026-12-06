import { GoogleLogin } from "@react-oauth/google";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

// Botón "Continuar con Google". Solo se muestra si hay VITE_GOOGLE_CLIENT_ID configurado.
export default function GoogleBoton({ alIngresar, alFallar }) {
    const { ingresa } = useAuth();

    if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
        return <p className="nota">El acceso con Google se activa configurando VITE_GOOGLE_CLIENT_ID.</p>;
    }

    const manejaExito = async (respuesta) => {
        try {
            const datos = await api("/auth/google", { metodo: "POST", cuerpo: { credential: respuesta.credential } });
            ingresa(datos);
            alIngresar(datos.usuario);
        } catch (error) {
            alFallar(error.message);
        }
    };

    return (
        <div className="google-boton">
            <GoogleLogin
                onSuccess={manejaExito}
                onError={() => alFallar("No se pudo iniciar sesión con Google")}
                text="continue_with"
                locale="es"
            />
        </div>
    );
}
