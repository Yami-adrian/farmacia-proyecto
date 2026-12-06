import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import { useCarrito } from "./context/CarritoContext.jsx";
import Inicio from "./pages/Inicio.jsx";
import Medicinas from "./pages/Medicinas.jsx";
import Packs from "./pages/Packs.jsx";
import Recomendador from "./pages/Recomendador.jsx";
import Login from "./pages/Login.jsx";
import Registro from "./pages/Registro.jsx";
import Olvide from "./pages/Olvide.jsx";
import Restablecer from "./pages/Restablecer.jsx";
import Carrito from "./pages/Carrito.jsx";
import MiCuenta from "./pages/MiCuenta.jsx";
import Panel from "./pages/admin/Panel.jsx";

// Solo entra quien tiene sesión (y, si se pide, el dueño)
function Protegida({ children, soloDueno = false }) {
    const { usuario, esDueno } = useAuth();
    const ubicacion = useLocation();

    if (!usuario) return <Navigate to="/login" state={{ desde: ubicacion.pathname }} replace />;
    if (soloDueno && !esDueno) return <Navigate to="/" replace />;
    return children;
}

export default function App() {
    const { aviso } = useCarrito();

    return (
        <>
            <Header />
            <main>
                <Routes>
                    <Route path="/" element={<Inicio />} />
                    <Route path="/medicinas" element={<Medicinas />} />
                    <Route path="/packs" element={<Packs />} />
                    <Route path="/recomendador" element={<Recomendador />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/registro" element={<Registro />} />
                    <Route path="/olvide" element={<Olvide />} />
                    <Route path="/restablecer/:token" element={<Restablecer />} />
                    <Route path="/carrito" element={<Carrito />} />
                    <Route path="/mi-cuenta" element={<Protegida><MiCuenta /></Protegida>} />
                    <Route path="/panel" element={<Protegida soloDueno><Panel /></Protegida>} />
                    <Route path="*" element={<section className="pagina"><h2>Página no encontrada</h2></section>} />
                </Routes>
            </main>
            <Footer />
            {aviso && <div className="toast">{aviso}</div>}
        </>
    );
}
