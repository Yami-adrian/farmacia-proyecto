import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CarritoProvider } from "./context/CarritoContext.jsx";
import "./estilos.css";

const googleId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const aplicacion = (
    <BrowserRouter>
        <AuthProvider>
            <CarritoProvider>
                <App />
            </CarritoProvider>
        </AuthProvider>
    </BrowserRouter>
);

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        {googleId ? <GoogleOAuthProvider clientId={googleId}>{aplicacion}</GoogleOAuthProvider> : aplicacion}
    </React.StrictMode>
);
