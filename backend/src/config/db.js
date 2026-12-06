// Conexión a MySQL con mysql2 (pool de conexiones)
import mysql from "mysql2/promise";
import "dotenv/config";

const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "farmacia",
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true,
    ssl: {
        minVersion: "TLSv1.2",
        rejectUnauthorized: true
    }
});

export default pool;