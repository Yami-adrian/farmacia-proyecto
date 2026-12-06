// Genera el PDF de la compra (boleta) con toda la información
import PDFDocument from "pdfkit";

const bs = (n) => "Bs. " + Number(n).toFixed(2).replace(".", ",");

export const generaBoleta = (res, venta, detalles, cliente) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=boleta-${venta.id}.pdf`);
    doc.pipe(res);

    // Encabezado
    doc.rect(0, 0, 612, 90).fill("#12b5b5");
    doc.fillColor("white").fontSize(22).font("Helvetica-Bold").text("Farmacia Salud Vital", 50, 28);
    doc.fontSize(11).font("Helvetica").text("Tu salud es nuestra prioridad", 50, 58);
    doc.fontSize(13).font("Helvetica-Bold").text(`BOLETA N° ${String(venta.id).padStart(6, "0")}`, 350, 35, { width: 210, align: "right" });

    // Datos de la compra
    doc.fillColor("#202629").fontSize(11).font("Helvetica");
    let y = 115;
    doc.font("Helvetica-Bold").text("Cliente:", 50, y).font("Helvetica").text(cliente.nombre, 120, y);
    doc.font("Helvetica-Bold").text("Correo:", 50, y + 18).font("Helvetica").text(cliente.email, 120, y + 18);
    doc.font("Helvetica-Bold").text("Fecha:", 50, y + 36).font("Helvetica").text(String(venta.fecha), 120, y + 36);
    if (venta.telefono) doc.font("Helvetica-Bold").text("Teléfono:", 330, y).font("Helvetica").text(venta.telefono, 400, y);
    if (venta.direccion) doc.font("Helvetica-Bold").text("Dirección:", 330, y + 18).font("Helvetica").text(venta.direccion, 400, y + 18, { width: 160 });

    // Tabla de detalle
    y = 185;
    doc.rect(50, y, 510, 22).fill("#079b9e");
    doc.fillColor("white").font("Helvetica-Bold").fontSize(10);
    doc.text("Descripción", 58, y + 6);
    doc.text("Cant.", 330, y + 6, { width: 40, align: "right" });
    doc.text("P. unit.", 380, y + 6, { width: 70, align: "right" });
    doc.text("Subtotal", 460, y + 6, { width: 92, align: "right" });

    y += 28;
    doc.fillColor("#202629").font("Helvetica").fontSize(10);
    detalles.forEach((d, i) => {
        if (y > 730) { doc.addPage(); y = 60; }
        if (i % 2 === 0) doc.rect(50, y - 4, 510, 20).fill("#f3fafa").fillColor("#202629");
        doc.text(d.descripcion, 58, y, { width: 265 });
        doc.text(String(d.cantidad), 330, y, { width: 40, align: "right" });
        doc.text(bs(d.precio_unitario), 380, y, { width: 70, align: "right" });
        doc.text(bs(d.subtotal), 460, y, { width: 92, align: "right" });
        y += 22;
    });

    // Total
    doc.moveTo(50, y + 4).lineTo(560, y + 4).strokeColor("#12b5b5").stroke();
    doc.font("Helvetica-Bold").fontSize(14).fillColor("#079b9e")
       .text(`TOTAL: ${bs(venta.total)}`, 300, y + 14, { width: 260, align: "right" });

    // Observaciones
    y += 55;
    doc.fillColor("#202629").font("Helvetica").fontSize(9);
    if (venta.receta_confirmada) {
        doc.text("El cliente declara contar con receta médica vigente para los medicamentos que la requieren.", 50, y, { width: 510 });
        y += 20;
    }
    doc.fillColor("#666").text(
        "Conserva este documento. Los medicamentos deben usarse según indicación médica. Gracias por tu compra.",
        50, y, { width: 510, align: "center" }
    );

    doc.end();
};
