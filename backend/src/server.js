// Servidor principal - Farmacia Salud Vital
import "dotenv/config";
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import pool from "./config/db.js";
import { especificacion } from "./config/swagger.js";
import { rutaNoEncontrada, manejadorErrores } from "./utils/errores.js";
import { aseguraDueno } from "./controllers/authController.js";
import authRoutes from "./routes/authRoutes.js";
import catalogoRoutes from "./routes/catalogoRoutes.js";
import ventasRoutes from "./routes/ventasRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

if (!process.env.JWT_SECRET) {
    console.error("Falta JWT_SECRET en el archivo .env");
    process.exit(1);
}

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

// Documentación Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(especificacion));

app.get("/api", (req, res) => res.json({ mensaje: "API Farmacia Salud Vital funcionando" }));
app.use("/api/auth", authRoutes);
app.use("/api", catalogoRoutes);
app.use("/api/ventas", ventasRoutes);
app.use("/api/admin", adminRoutes);

app.use(rutaNoEncontrada);
app.use(manejadorErrores);

// Que el servidor no se detenga ante errores no controlados
process.on("unhandledRejection", (e) => console.error("[unhandledRejection]", e));
process.on("uncaughtException", (e) => console.error("[uncaughtException]", e));

const PUERTO = process.env.PORT || 4000;

try {
    await pool.query("SELECT 1");
    await aseguraDueno();
    console.log("Conectado a MySQL");
} catch (error) {
    console.error("No se pudo conectar a MySQL. ¿Está iniciado XAMPP y creada la base 'farmacia'?", error.message);
}

app.listen(PUERTO, () => {
    console.log(`API en http://localhost:${PUERTO}  |  Swagger en http://localhost:${PUERTO}/api-docs`);
});
