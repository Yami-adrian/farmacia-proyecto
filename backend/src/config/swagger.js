// Documentación de la API (OpenAPI 3) servida con Swagger UI en /api-docs
const seguro = [{ bearerAuth: [] }];
const json = (propiedades, requeridos = []) => ({
    required: true,
    content: { "application/json": { schema: { type: "object", required: requeridos, properties: propiedades } } }
});
const texto = { type: "string" };
const entero = { type: "integer" };
const numero = { type: "number" };
const ok = (descripcion = "OK") => ({ 200: { description: descripcion } });

const medicamentoCuerpo = json({
    nombre: texto, descripcion: texto, categoria: texto, precio: numero,
    stock: entero, stock_minimo: entero, requiere_receta: { type: "boolean" }, imagen: texto
}, ["nombre", "descripcion", "categoria", "precio", "stock"]);

const idParam = { name: "id", in: "path", required: true, schema: entero };

export const especificacion = {
    openapi: "3.0.3",
    info: {
        title: "API Farmacia Salud Vital",
        version: "1.0.0",
        description: "Catálogo, packs, recomendador por síntomas, compras con PDF, autenticación con CAPTCHA, " +
                     "bloqueo por intentos, logs de acceso e inventario (solo dueño). Precios en bolivianos (Bs.)."
    },
    servers: [{ url: "/api" }],
    components: { securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } } },
    paths: {
        "/auth/captcha": { get: { tags: ["Autenticación"], summary: "Genera un CAPTCHA (id + imagen SVG)", responses: ok() } },
        "/auth/registro": { post: { tags: ["Autenticación"], summary: "Crea una cuenta (valida fortaleza de contraseña y CAPTCHA)",
            requestBody: json({ nombre: texto, email: texto, password: texto, captchaId: texto, captcha: texto },
                ["nombre", "email", "password", "captchaId", "captcha"]),
            responses: { 201: { description: "Cuenta creada" }, 400: { description: "Datos inválidos o contraseña débil" }, 409: { description: "Correo repetido" } } } },
        "/auth/login": { post: { tags: ["Autenticación"], summary: "Inicia sesión (3 intentos, luego bloqueo temporal)",
            requestBody: json({ email: texto, password: texto, captchaId: texto, captcha: texto }, ["email", "password", "captchaId", "captcha"]),
            responses: { 200: { description: "Devuelve token JWT" }, 401: { description: "Credenciales incorrectas" }, 423: { description: "Cuenta bloqueada temporalmente" } } } },
        "/auth/google": { post: { tags: ["Autenticación"], summary: "Inicia sesión con Google",
            requestBody: json({ credential: texto }, ["credential"]), responses: ok("Devuelve token JWT") } },
        "/auth/logout": { post: { tags: ["Autenticación"], summary: "Cierra sesión (registra la salida en el log)", security: seguro, responses: ok() } },
        "/auth/perfil": { get: { tags: ["Autenticación"], summary: "Datos del usuario autenticado", security: seguro, responses: ok() } },
        "/auth/olvide": { post: { tags: ["Autenticación"], summary: "Solicita enlace para recuperar contraseña",
            requestBody: json({ email: texto }, ["email"]), responses: ok() } },
        "/auth/restablecer": { post: { tags: ["Autenticación"], summary: "Establece una nueva contraseña con el token recibido",
            requestBody: json({ token: texto, password: texto }, ["token", "password"]), responses: ok() } },

        "/medicamentos": { get: { tags: ["Catálogo"], summary: "Lista medicamentos con buscador",
            parameters: [{ name: "buscar", in: "query", schema: texto }, { name: "categoria", in: "query", schema: texto }], responses: ok() } },
        "/medicamentos/categorias": { get: { tags: ["Catálogo"], summary: "Lista las categorías", responses: ok() } },
        "/medicamentos/{id}": { get: { tags: ["Catálogo"], summary: "Obtiene un medicamento", parameters: [idParam], responses: { ...ok(), 404: { description: "No existe" } } } },
        "/packs": { get: { tags: ["Catálogo"], summary: "Lista los packs por enfermedad", responses: ok() } },

        "/recomendador/sintomas": { get: { tags: ["Recomendador"], summary: "Lista los síntomas disponibles", responses: ok() } },
        "/recomendador": { post: { tags: ["Recomendador"], summary: "Recomienda medicinas o un especialista según síntomas",
            requestBody: json({ sintomas: { type: "array", items: entero }, dias: entero }, ["sintomas"]), responses: ok() } },

        "/ventas": {
            post: { tags: ["Compras"], summary: "Realiza una compra (descuenta stock)", security: seguro,
                requestBody: json({
                    items: { type: "array", items: { type: "object", properties: { tipo: { type: "string", enum: ["medicamento", "pack"] }, id: entero, cantidad: entero } } },
                    telefono: texto, direccion: texto, recetaConfirmada: { type: "boolean" }
                }, ["items"]),
                responses: { 201: { description: "Compra creada" }, 409: { description: "Stock insuficiente" } } },
            get: { tags: ["Compras"], summary: "Todas las ventas (solo dueño)", security: seguro, responses: ok() }
        },
        "/ventas/mias": { get: { tags: ["Compras"], summary: "Mis compras", security: seguro, responses: ok() } },
        "/ventas/{id}/pdf": { get: { tags: ["Compras"], summary: "Descarga la boleta en PDF", security: seguro, parameters: [idParam], responses: ok("Archivo PDF") } },

        "/admin/medicamentos": {
            get: { tags: ["Dueño - Medicamentos"], summary: "Lista todos (incluye eliminados y stock)", security: seguro, responses: ok() },
            post: { tags: ["Dueño - Medicamentos"], summary: "Crea un medicamento", security: seguro, requestBody: medicamentoCuerpo, responses: { 201: { description: "Creado" } } }
        },
        "/admin/medicamentos/{id}": {
            put: { tags: ["Dueño - Medicamentos"], summary: "Actualiza un medicamento", security: seguro, parameters: [idParam], requestBody: medicamentoCuerpo, responses: ok() },
            delete: { tags: ["Dueño - Medicamentos"], summary: "Eliminación lógica (activo = 0)", security: seguro, parameters: [idParam], responses: ok() }
        },
        "/admin/medicamentos/{id}/restaurar": { patch: { tags: ["Dueño - Medicamentos"], summary: "Restaura un medicamento eliminado", security: seguro, parameters: [idParam], responses: ok() } },
        "/admin/packs": { get: { tags: ["Dueño - Packs"], summary: "Lista todos los packs", security: seguro, responses: ok() } },
        "/admin/packs/{id}": { delete: { tags: ["Dueño - Packs"], summary: "Eliminación lógica de un pack", security: seguro, parameters: [idParam], responses: ok() } },
        "/admin/packs/{id}/restaurar": { patch: { tags: ["Dueño - Packs"], summary: "Restaura un pack", security: seguro, parameters: [idParam], responses: ok() } },
        "/admin/inventario": { get: { tags: ["Dueño - Inventario"], summary: "Existencias de todos los medicamentos", security: seguro, responses: ok() } },
        "/admin/inventario/pdf": { get: { tags: ["Dueño - Inventario"], summary: "Reporte PDF del inventario", security: seguro, responses: ok("Archivo PDF") } },
        "/admin/inventario/{id}": { patch: { tags: ["Dueño - Inventario"], summary: "Actualiza stock y stock mínimo", security: seguro, parameters: [idParam],
            requestBody: json({ stock: entero, stock_minimo: entero }, ["stock"]), responses: ok() } },
        "/admin/estadisticas": { get: { tags: ["Dueño - Reportes"], summary: "Datos para los gráficos estadísticos", security: seguro, responses: ok() } },
        "/admin/logs": { get: { tags: ["Dueño - Reportes"], summary: "Log de accesos (usuario, ip, evento, navegador, fecha y hora)", security: seguro,
            parameters: [{ name: "limite", in: "query", schema: entero }], responses: ok() } }
    }
};
