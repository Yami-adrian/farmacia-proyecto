import { bs } from "../api.js";
import { useCarrito } from "../context/CarritoContext.jsx";

const IMAGEN_POR_DEFECTO = "https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&w=400&q=80";

export default function ProductoCard({ medicamento }) {
    const { agrega } = useCarrito();
    const m = medicamento;

    return (
        <article className="producto">
            <img src={m.imagen || IMAGEN_POR_DEFECTO} alt={m.nombre} loading="lazy" />
            <h3>{m.nombre}</h3>
            <p className="descripcion">{m.descripcion}</p>
            {m.requiere_receta === 1 && <span className="etiqueta-receta">Requiere receta</span>}
            <p className="precio">{bs(m.precio)}</p>
            <button
                disabled={!m.disponible}
                onClick={() => agrega({
                    tipo: "medicamento", id: m.id, nombre: m.nombre,
                    precio: Number(m.precio), requiereReceta: m.requiere_receta === 1
                })}
            >
                {m.disponible ? "AÑADIR AL CARRITO" : "AGOTADO"}
            </button>
        </article>
    );
}
