import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer id="contacto">
            <div>
                <Link to="/" className="logo logo-footer">
                    <span className="cruz">✚</span>
                    <span>Farmacia<br />Salud Vital</span>
                </Link>
                <p>Tu salud es nuestra prioridad.</p>
            </div>
            <div>
                <h3>Enlaces</h3>
                <Link to="/">Inicio</Link>
                <Link to="/medicinas">Medicinas</Link>
                <Link to="/packs">Packs</Link>
                <Link to="/recomendador">Recomendador</Link>
            </div>
            <div>
                <h3>Contacto</h3>
                <p>Oruro, Bolivia</p>
                <p>Correo: contacto@saludvital.com</p>
            </div>
            <div>
                <h3>Importante</h3>
                <p>Los antibióticos se venden solo con receta médica.</p>
            </div>
            <p className="copyright">© 2026 Farmacia Salud Vital. Todos los derechos reservados.</p>
        </footer>
    );
}
