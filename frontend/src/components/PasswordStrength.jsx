import { nivelPassword } from "../api.js";

// Barra que indica si la contraseña es débil, intermedia o fuerte
export default function PasswordStrength({ password }) {
    if (!password) return null;
    const nivel = nivelPassword(password);

    return (
        <div className={`fuerza fuerza-${nivel === "débil" ? "debil" : nivel}`}>
            <div className="fuerza-barra"><span /></div>
            <small>
                Contraseña {nivel}
                {nivel === "débil" && " (mínimo 8 caracteres con mayúsculas, minúsculas, números y símbolos)"}
            </small>
        </div>
    );
}
