import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import ProductoCard from "../components/ProductoCard.jsx";

export default function Medicinas() {
    const [parametros, setParametros] = useSearchParams();
    const [buscar, setBuscar] = useState(parametros.get("buscar") || "");
    const [categoria, setCategoria] = useState("");
    const [categorias, setCategorias] = useState([]);
    const [medicamentos, setMedicamentos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    // Si llega una búsqueda desde el encabezado, se actualiza el campo
    useEffect(() => {
        setBuscar(parametros.get("buscar") || "");
    }, [parametros]);

    useEffect(() => {
        api("/medicamentos/categorias").then(setCategorias).catch(() => {});
    }, []);

    // Búsqueda con una pequeña espera para no consultar en cada letra
    useEffect(() => {
        const espera = setTimeout(async () => {
            try {
                setCargando(true);
                const consulta = new URLSearchParams({ buscar, categoria }).toString();
                setMedicamentos(await api(`/medicamentos?${consulta}`));
                setError("");
            } catch (e) {
                setError(e.message);
            } finally {
                setCargando(false);
            }
        }, 300);
        return () => clearTimeout(espera);
    }, [buscar, categoria]);

    const cambiaBusqueda = (valor) => {
        setBuscar(valor);
        setParametros(valor ? { buscar: valor } : {});
    };

    return (
        <section className="productos-seccion">
            <div className="titulo-seccion">
                <h2>MEDICINAS</h2>
                <span>Precios en bolivianos (Bs.)</span>
            </div>

            <div className="filtros">
                <input
                    type="search"
                    placeholder="Buscar medicamento (ej: paracetamol)"
                    value={buscar}
                    onChange={e => cambiaBusqueda(e.target.value)}
                />
                <select value={categoria} onChange={e => setCategoria(e.target.value)}>
                    <option value="">Todas las categorías</option>
                    {categorias.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            {error && <p className="mensaje-error">{error}</p>}
            {cargando && <p className="nota">Buscando...</p>}
            {!cargando && !error && medicamentos.length === 0 && <p>No se encontraron productos.</p>}

            <div className="productos">
                {medicamentos.map(m => <ProductoCard key={m.id} medicamento={m} />)}
            </div>
        </section>
    );
}
