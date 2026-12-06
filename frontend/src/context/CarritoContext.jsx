import { createContext, useContext, useEffect, useState } from "react";

const CarritoContext = createContext(null);
export const useCarrito = () => useContext(CarritoContext);

export function CarritoProvider({ children }) {
    const [items, setItems] = useState(() => {
        try { return JSON.parse(localStorage.getItem("carrito")) || []; } catch { return []; }
    });
    const [aviso, setAviso] = useState("");

    useEffect(() => {
        localStorage.setItem("carrito", JSON.stringify(items));
    }, [items]);

    const mostrarAviso = (texto) => {
        setAviso(texto);
        setTimeout(() => setAviso(""), 2000);
    };

    // item: { tipo: "medicamento" | "pack", id, nombre, precio, requiereReceta }
    const agrega = (item) => {
        setItems(actuales => {
            const existe = actuales.find(i => i.tipo === item.tipo && i.id === item.id);
            if (existe) {
                return actuales.map(i => i === existe ? { ...i, cantidad: Math.min(i.cantidad + 1, 50) } : i);
            }
            return [...actuales, { ...item, cantidad: 1 }];
        });
        mostrarAviso(`${item.nombre} se añadió al carrito`);
    };

    const cambiaCantidad = (tipo, id, cantidad) => {
        if (cantidad < 1) return;
        setItems(actuales => actuales.map(i =>
            i.tipo === tipo && i.id === id ? { ...i, cantidad: Math.min(cantidad, 50) } : i
        ));
    };

    const quita = (tipo, id) =>
        setItems(actuales => actuales.filter(i => !(i.tipo === tipo && i.id === id)));

    const vacia = () => setItems([]);

    const total = items.reduce((suma, i) => suma + i.precio * i.cantidad, 0);
    const cantidadTotal = items.reduce((suma, i) => suma + i.cantidad, 0);
    const hayReceta = items.some(i => i.requiereReceta);

    return (
        <CarritoContext.Provider value={{ items, agrega, cambiaCantidad, quita, vacia, total, cantidadTotal, hayReceta, aviso }}>
            {children}
        </CarritoContext.Provider>
    );
}
