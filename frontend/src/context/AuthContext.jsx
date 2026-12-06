import { createContext, useContext, useState } from "react";
import { api } from "../api.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(() => {
        try { return JSON.parse(localStorage.getItem("usuario")); } catch { return null; }
    });

    // Guarda la sesión que devuelve el backend (token + datos)
    const ingresa = ({ token, usuario }) => {
        localStorage.setItem("token", token);
        localStorage.setItem("usuario", JSON.stringify(usuario));
        setUsuario(usuario);
    };

    const salir = async () => {
        try { await api("/auth/logout", { metodo: "POST" }); } catch { /* ya vencida */ }
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
        setUsuario(null);
    };

    return (
        <AuthContext.Provider value={{ usuario, ingresa, salir, esDueno: usuario?.rol === "dueno" }}>
            {children}
        </AuthContext.Provider>
    );
}
