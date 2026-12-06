import { useState } from "react";

export default function CampoPassword({ value, onChange, minLength }) {
    const [mostrar, setMostrar] = useState(false);

    return (
        <div className="campo-password">
            <input
                type={mostrar ? "text" : "password"}
                required
                minLength={minLength}
                value={value}
                onChange={onChange}
            />

            <button
                type="button"
                className="ver-password"
                onClick={() => setMostrar(!mostrar)}
                aria-label={mostrar ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
                {mostrar ? "Ocultar" : "Mostrar"}
            </button>
        </div>
    );
}