import { useEffect, useState } from "react";
import { api } from "../api.js";

// Muestra el CAPTCHA del servidor. "recarga" cambia para pedir uno nuevo (cada uno se usa una sola vez).
export default function Captcha({ valor, onChange, recarga }) {
    const [captcha, setCaptcha] = useState(null);
    const [error, setError] = useState("");

    const carga = async () => {
        try {
            setError("");
            const datos = await api("/auth/captcha");
            setCaptcha(datos);
            onChange({ id: datos.id, texto: "" });
        } catch {
            setError("No se pudo cargar el CAPTCHA");
        }
    };

    useEffect(() => { carga(); }, [recarga]);   // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="captcha">
            <label>Escribe el texto de la imagen</label>
            <div className="captcha-fila">
                {captcha && (
                    <img
                        alt="CAPTCHA"
                        src={`data:image/svg+xml;utf8,${encodeURIComponent(captcha.svg)}`}
                    />
                )}
                <button type="button" className="boton-secundario" onClick={carga} title="Nuevo CAPTCHA">↻</button>
            </div>
            <input
                type="text"
                value={valor}
                maxLength={5}
                autoComplete="off"
                placeholder="Ej: K7P2M"
                required
                onChange={e => onChange({ id: captcha?.id, texto: e.target.value })}
            />
            {error && <p className="mensaje-error">{error}</p>}
        </div>
    );
}
