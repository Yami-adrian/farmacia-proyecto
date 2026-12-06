import { useEffect, useState } from "react";
import { api, bs } from "../api.js";
import { useCarrito } from "../context/CarritoContext.jsx";

export default function Recomendador() {
    const [sintomas, setSintomas] = useState([]);
    const [elegidos, setElegidos] = useState([]);
    const [dias, setDias] = useState(1);
    const [resultado, setResultado] = useState(null);
    const [error, setError] = useState("");
    const { agrega } = useCarrito();

    useEffect(() => {
        api("/recomendador/sintomas").then(setSintomas).catch(e => setError(e.message));
    }, []);

    const alterna = (id) => {
        setElegidos(actuales =>
            actuales.includes(id) ? actuales.filter(x => x !== id) : [...actuales, id]
        );
    };

    const consulta = async () => {
        try {
            setError("");
            setResultado(await api("/recomendador", { metodo: "POST", cuerpo: { sintomas: elegidos, dias: Number(dias) } }));
        } catch (e) {
            setError(e.message);
            setResultado(null);
        }
    };

    return (
        <section className="pagina">
            <h2>¿Qué síntomas tienes?</h2>
            <p className="nota">Marca lo que sientes y te orientaremos. No reemplaza a un médico.</p>

            <div className="sintomas">
                {sintomas.map(s => (
                    <label key={s.id} className={`sintoma ${s.alarma ? "alarma" : ""}`}>
                        <input type="checkbox" checked={elegidos.includes(s.id)} onChange={() => alterna(s.id)} />
                        {s.nombre}
                    </label>
                ))}
            </div>

            <label className="campo-dias">
                ¿Hace cuántos días tienes los síntomas?
                <input type="number" min="0" max="60" value={dias} onChange={e => setDias(e.target.value)} />
            </label>

            <button className="boton" disabled={elegidos.length === 0} onClick={consulta}>
                VER RECOMENDACIÓN
            </button>

            {error && <p className="mensaje-error">{error}</p>}

            {resultado && (
                <div className={`resultado resultado-${resultado.nivel}`}>
                    <p><strong>{resultado.mensaje}</strong></p>

                    {resultado.especialistas.length > 0 && (
                        <p>👨‍⚕️ Especialista sugerido: <strong>{resultado.especialistas.join(", ")}</strong></p>
                    )}

                    {resultado.medicamentos.map(m => (
                        <div key={m.id} className="recomendado">
                            <div>
                                <strong>{m.nombre}</strong>
                                <p>{m.descripcion}</p>
                                <p className="precio">{bs(m.precio)}</p>
                            </div>
                            <button onClick={() => agrega({
                                tipo: "medicamento", id: m.id, nombre: m.nombre,
                                precio: Number(m.precio), requiereReceta: false
                            })}>AÑADIR</button>
                        </div>
                    ))}

                    <p className="nota">{resultado.aviso}</p>
                </div>
            )}
        </section>
    );
}
