import { useState } from "react";
import Dashboard from "./Dashboard.jsx";
import MedicamentosAdmin from "./MedicamentosAdmin.jsx";
import Inventario from "./Inventario.jsx";
import Logs from "./Logs.jsx";

// Panel del dueño: solo accesible con rol "dueno" (protegido en App.jsx y en el backend)
const SECCIONES = [
    { id: "estadisticas", nombre: "📊 Estadísticas" },
    { id: "inventario", nombre: "📦 Inventario" },
    { id: "medicamentos", nombre: "💊 Medicamentos" },
    { id: "accesos", nombre: "🔐 Accesos" }
];

export default function Panel() {
    const [seccion, setSeccion] = useState("estadisticas");

    return (
        <section className="pagina ancha">
            <h2>Panel del dueño</h2>

            <div className="pestanas">
                {SECCIONES.map(s => (
                    <button key={s.id} className={seccion === s.id ? "activa" : ""} onClick={() => setSeccion(s.id)}>
                        {s.nombre}
                    </button>
                ))}
            </div>

            {seccion === "estadisticas" && <Dashboard />}
            {seccion === "inventario" && <Inventario />}
            {seccion === "medicamentos" && <MedicamentosAdmin />}
            {seccion === "accesos" && <Logs />}
        </section>
    );
}
