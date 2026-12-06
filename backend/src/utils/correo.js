// Envío del correo de recuperación de contraseña.
// Si no hay SMTP configurado, el enlace se muestra en la consola del servidor.
export const enviaCorreoRecuperacion = async (destino, enlace) => {
    if (!process.env.SMTP_HOST) {
        console.log(`\n[RECUPERACIÓN] Enlace para ${destino}:\n${enlace}\n`);
        return false;
    }

    const nodemailer = (await import("nodemailer")).default;
    const transporte = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });

    await transporte.sendMail({
        from: `"Farmacia Salud Vital" <${process.env.SMTP_USER}>`,
        to: destino,
        subject: "Recupera tu contraseña",
        html: `<p>Recibimos una solicitud para restablecer tu contraseña.</p>
               <p><a href="${enlace}">Haz clic aquí para crear una nueva</a> (válido por 30 minutos).</p>
               <p>Si no fuiste tú, ignora este mensaje.</p>`
    });
    return true;
};
