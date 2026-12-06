import { useEffect, useState } from "react";
import { api } from "../../api.js";

// Log de accesos: usuario, ip, evento (ingreso/salida), navegador, fecha y hora
export default function Logs() {
    const [logs, setLogs] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        api("/admin/logs?limite=200").then(setLogs).catch(e => setError(e.message));
    }, []);

    return (
        <>
            {error && <p className="mensaje-error">{error}</p>}
            <div className="tabla-scroll">
                <table className="tabla">
                    <thead>
                        <tr><th>Fecha y hora</th><th>Usuario</th><th>IP</th><th>Evento</th><th>Navegador</th></tr>
                    </thead>
                    <tbody>
                        {logs.map(l => (
                            <tr key={l.id}>
                                <td>{l.fecha_hora}</td>
                                <td>{l.email}</td>
                                <td>{l.ip}</td>
                                <td><span className={`estado estado-${l.evento}`}>{l.evento.replace("_", " ")}</span></td>
                                <td className="navegador">{l.navegador}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
