import { bs } from "../api.js";
import { useCarrito } from "../context/CarritoContext.jsx";

export default function PackCard({ pack }) {
    const { agrega } = useCarrito();

    return (
        <article className="pack">
            <span className="etiqueta-descuento">-{pack.descuento}%</span>
            <h3>{pack.nombre}</h3>
            <p className="descripcion">{pack.descripcion}</p>

            <ul>
                {pack.productos.map(p => (
                    <li key={p.id}>{p.cantidad} x {p.nombre}</li>
                ))}
            </ul>

            {pack.requiereReceta && <span className="etiqueta-receta">Incluye medicamento con receta</span>}

            <p className="precio">
                <s>{bs(pack.precioNormal)}</s> {bs(pack.precio)}
            </p>

            <button
    className="boton-pack"
    disabled={!pack.disponible}
    onClick={() => agrega({
        tipo: "pack",
        id: pack.id,
        nombre: pack.nombre,
        precio: pack.precio,
        requiereReceta: pack.requiereReceta
    })}
>
    {pack.disponible ? "AÑADIR PACK" : "NO DISPONIBLE"}
</button>
        </article>
    );
}
