import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";

export default function Header() {
    const { usuario, esDueno } = useAuth();
    const { cantidadTotal } = useCarrito();
    const [menuAbierto, setMenuAbierto] = useState(false);
    const [busqueda, setBusqueda] = useState("");
    const navegar = useNavigate();

    const cierra = () => setMenuAbierto(false);
    const clase = ({ isActive }) => (isActive ? "activo" : "");

    // El buscador del encabezado lleva a la lista de medicinas ya filtrada
    const buscar = (evento) => {
        evento.preventDefault();
        navegar(`/medicinas?buscar=${encodeURIComponent(busqueda.trim())}`);
        cierra();
    };

    return (
        <header className="encabezado">
            <Link to="/" className="logo" onClick={cierra}>
                <span className="cruz">✚</span>
                <span>Farmacia<br />Salud Vital</span>
            </Link>

            <button className="boton-menu" onClick={() => setMenuAbierto(!menuAbierto)} aria-label="Abrir menú">
                {menuAbierto ? "✕" : "☰"}
            </button>

            <nav className={menuAbierto ? "abierto" : ""}>
                <NavLink to="/" end className={clase} onClick={cierra}>Inicio</NavLink>
                <NavLink to="/medicinas" className={clase} onClick={cierra}>Medicinas</NavLink>
                <NavLink to="/packs" className={clase} onClick={cierra}>Packs</NavLink>
                <NavLink to="/recomendador" className={clase} onClick={cierra}>¿Qué síntomas tengo?</NavLink>
                {esDueno && <NavLink to="/panel" className={clase} onClick={cierra}>Panel del dueño</NavLink>}
            </nav>

            <form onSubmit={buscar} className="form-buscador">
                <input
                    type="search"
                    id="buscador"
                    placeholder="Buscar productos..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                />
            </form>

            <Link to={usuario ? "/mi-cuenta" : "/login"} className="boton-cuenta">
                ♙ {usuario ? usuario.nombre.split(" ")[0] : "Ingresar"}
            </Link>

            <Link to="/carrito" className="boton-carrito" aria-label="Carrito">
                🛍️ <span id="contador">{cantidadTotal}</span>
            </Link>
        </header>
    );
}
