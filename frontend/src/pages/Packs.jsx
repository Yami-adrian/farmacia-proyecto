import { useEffect, useState } from "react";
import { api } from "../api.js";
import PackCard from "../components/PackCard.jsx";

export default function Packs() {
    const [packs, setPacks] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        api("/packs").then(setPacks).catch(e => setError(e.message));
    }, []);

    return (
        <section className="productos-seccion">
            <div className="titulo-seccion">
                <h2>PACKS POR ENFERMEDAD</h2>
                <span>Todo lo que necesitas en un solo paquete, con descuento</span>
            </div>
            {error && <p className="mensaje-error">{error}</p>}
            <div className="productos">
                {packs.map(p => <PackCard key={p.id} pack={p} />)}
            </div>
        </section>
    );
}
