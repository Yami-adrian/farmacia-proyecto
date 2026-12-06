import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// En desarrollo, las llamadas a /api se envían al backend (puerto 4000)
export default defineConfig({
    plugins: [react()],
    server: {
        host: true,   // permite abrir la página desde el celular en la misma red WiFi
        proxy: { "/api": "http://localhost:4000" }
    }
});
