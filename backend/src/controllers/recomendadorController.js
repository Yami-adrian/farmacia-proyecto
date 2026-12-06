// Recomendador de medicamentos según síntomas (orientativo, no reemplaza al médico)
import pool from "../config/db.js";
import { ErrorHttp } from "../utils/errores.js";

const AVISO = "Esta recomendación es solo orientativa y no reemplaza la consulta con un médico. " +
              "Si los síntomas empeoran, consulta a un profesional de salud.";

// GET /api/recomendador/sintomas
export const listaSintomas = async (req, res) => {
    const [filas] = await pool.query("SELECT id, nombre, alarma FROM sintomas ORDER BY alarma, id");
    res.json(filas);
};

// POST /api/recomendador   body: { sintomas: [ids], dias: número }
export const recomienda = async (req, res) => {
    const { sintomas, dias = 1 } = req.body;

    const [elegidos] = await pool.query("SELECT * FROM sintomas WHERE id IN (?)", [sintomas]);
    if (elegidos.length === 0) throw new ErrorHttp(400, "Selecciona al menos un síntoma válido");

    // 1) Síntomas de alarma: no se recomienda medicina, se deriva a un especialista
    const alarmas = elegidos.filter(s => s.alarma === 1);
    if (alarmas.length > 0) {
        return res.json({
            nivel: "urgente",
            mensaje: "Estos síntomas pueden ser graves. No te automediques: acude a un centro de salud o a emergencias.",
            especialistas: [...new Set(alarmas.map(s => s.especialista))],
            medicamentos: [],
            aviso: AVISO
        });
    }

    // 2) Medicamentos que cubren más síntomas elegidos (solo sin receta y con stock)
    const [medicamentos] = await pool.query(
        `SELECT m.id, m.nombre, m.descripcion, m.precio, COUNT(*) AS coincidencias
         FROM sintoma_medicamento sm
         JOIN medicamentos m ON m.id = sm.medicamento_id
         WHERE sm.sintoma_id IN (?) AND m.activo = 1 AND m.stock > 0 AND m.requiere_receta = 0
         GROUP BY m.id, m.nombre, m.descripcion, m.precio
         ORDER BY coincidencias DESC, m.precio ASC
         LIMIT 4`,
        [sintomas]
    );

    // 3) ¿Conviene ir al médico? (más de 3 días o varios síntomas a la vez)
    const especialistas = [...new Set(elegidos.map(s => s.especialista))];
    const debeIrAlMedico = Number(dias) > 3 || elegidos.length >= 4;

    res.json({
        nivel: debeIrAlMedico ? "consulta" : "automedicacion",
        mensaje: debeIrAlMedico
            ? "Por la duración o cantidad de síntomas te recomendamos visitar a un médico. Mientras tanto, estas opciones pueden aliviarte."
            : "Estas opciones de venta libre pueden aliviar tus síntomas.",
        especialistas: debeIrAlMedico ? especialistas : [],
        medicamentos,
        aviso: AVISO
    });
};
