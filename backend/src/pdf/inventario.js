// Reporte PDF del inventario (solo el dueño)
import PDFDocument from "pdfkit";

export const generaReporteInventario = (res, medicamentos) => {
    const doc = new PDFDocument({ size: "A4", margin: 40 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=inventario.pdf");
    doc.pipe(res);

    doc.fontSize(18).font("Helvetica-Bold").fillColor("#079b9e").text("Farmacia Salud Vital - Inventario", 40, 40);
    doc.fontSize(10).font("Helvetica").fillColor("#202629").text(`Generado: ${new Date().toLocaleString("es-BO")}`, 40, 66);

    const cabecera = (y) => {
        doc.rect(40, y, 515, 20).fill("#079b9e");
        doc.fillColor("white").font("Helvetica-Bold").fontSize(9);
        doc.text("Medicamento", 46, y + 6);
        doc.text("Categoría", 230, y + 6);
        doc.text("Precio", 330, y + 6, { width: 55, align: "right" });
        doc.text("Stock", 395, y + 6, { width: 40, align: "right" });
        doc.text("Mínimo", 440, y + 6, { width: 45, align: "right" });
        doc.text("Estado", 495, y + 6);
    };

    let y = 95;
    cabecera(y);
    y += 26;

    medicamentos.forEach((m, i) => {
        if (y > 770) { doc.addPage(); y = 40; cabecera(y); y += 26; }
        const estado = m.stock === 0 ? "AGOTADO" : m.stock <= m.stock_minimo ? "BAJO" : "OK";
        if (i % 2 === 0) doc.rect(40, y - 4, 515, 18).fill("#f3fafa");
        doc.fillColor(estado === "OK" ? "#202629" : "#b21f2d").font("Helvetica").fontSize(9);
        doc.text(m.nombre, 46, y, { width: 180 });
        doc.text(m.categoria, 230, y, { width: 95 });
        doc.text(Number(m.precio).toFixed(2).replace(".", ","), 330, y, { width: 55, align: "right" });
        doc.text(String(m.stock), 395, y, { width: 40, align: "right" });
        doc.text(String(m.stock_minimo), 440, y, { width: 45, align: "right" });
        doc.text(estado, 495, y);
        y += 20;
    });

    const valor = medicamentos.reduce((s, m) => s + Number(m.precio) * m.stock, 0);
    doc.fillColor("#079b9e").font("Helvetica-Bold").fontSize(11)
       .text(`Valor total del inventario: Bs. ${valor.toFixed(2).replace(".", ",")}`, 40, y + 12);

    doc.end();
};
