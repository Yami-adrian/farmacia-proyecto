import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import ProductoCard from "../components/ProductoCard.jsx";
import PackCard from "../components/PackCard.jsx";

export default function Inicio() {
    const [destacados, setDestacados] = useState([]);
    const [packs, setPacks] = useState([]);

    useEffect(() => {
        api("/medicamentos").then(datos => setDestacados(datos.slice(0, 6))).catch(() => {});
        api("/packs").then(datos => setPacks(datos.slice(0, 3))).catch(() => {});
    }, []);

    return (
        <>
            <section className="banner">
                <div className="banner-texto">
                    <h1>TU SALUD, NUESTRA PRIORIDAD.</h1>
                    <p>Compra tus medicamentos y recibe tu boleta en PDF al instante.</p>
                    <Link to="/medicinas" className="boton">COMPRAR AHORA</Link>
                </div>
                <div className="banner-imagen">
                    <img
                        src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=700&q=85"
                        alt="Profesional de salud"
                    />
                </div>
            </section>

            <section className="accesos">
                <article className="acceso">
                    <div className="icono">✚</div>
                    <div>
                        <h3>MEDICINAS</h3>
                        <p>Busca y compra tus medicamentos</p>
                        <Link to="/medicinas" className="boton-acceso">BUSCAR PRODUCTOS</Link>
                    </div>
                </article>
                <article className="acceso">
                    <div className="icono">📦</div>
                    <div>
                        <h3>PACKS</h3>
                        <p>Gripe, amígdalas, tos y más</p>
                        <Link to="/packs" className="boton-acceso">VER PACKS</Link>
                    </div>
                </article>
                <article className="acceso">
                    <div className="icono">⚕️</div>
                    <div>
                        <h3>SÍNTOMAS</h3>
                        <p>Te orientamos según cómo te sientes</p>
                        <Link to="/recomendador" className="boton-acceso">CONSULTAR</Link>
                    </div>
                </article>
                <article className="acceso">
                    <div className="icono">♙</div>
                    <div>
                        <h3>CUENTA</h3>
                        <p>Ingresa con Google o crea tu cuenta</p>
                        <Link to="/login" className="boton-acceso">INGRESAR</Link>
                    </div>
                </article>
            </section>

            <section className="productos-seccion">
                <div className="titulo-seccion">
                    <h2>PRODUCTOS DESTACADOS</h2>
                    <span>Cuida tu salud todos los días</span>
                </div>
                <div className="productos">
                    {destacados.map(m => <ProductoCard key={m.id} medicamento={m} />)}
                </div>
            </section>

            <section className="productos-seccion">
                <div className="titulo-seccion">
                    <h2>PACKS POR ENFERMEDAD</h2>
                    <Link to="/packs">Ver todos →</Link>
                </div>
                <div className="productos">
                    {packs.map(p => <PackCard key={p.id} pack={p} />)}
                </div>
            </section>
        </>
    );
}
