# Farmacia Salud Vital

Sistema web de farmacia: catálogo con buscador (precios en Bs.), packs por enfermedad, recomendador por síntomas,
carrito con boleta en PDF, cuentas (Google o creadas en el sitio) e inventario visible solo para el dueño.

- **Frontend:** React + Vite (basado en el HTML/CSS/JS de la carpeta `farmacia`, mismo diseño turquesa)
- **Backend:** Node.js + Express + mysql2
- **Base de datos:** MySQL (XAMPP / phpMyAdmin)

## Cómo ejecutarlo

1. Inicia **Apache y MySQL** en XAMPP. En phpMyAdmin (pestaña SQL) ejecuta `sql/farmacia.sql`.
2. Backend:
   ```
   cd backend
   cp .env.example .env      (edita JWT_SECRET y, si quieres, el correo/contraseña del dueño)
   npm install
   npm start
   ```
   - API: http://localhost:4000/api
   - **Swagger:** http://localhost:4000/api-docs
   - Al iniciar se crea la cuenta del dueño con `DUENO_EMAIL` y `DUENO_PASSWORD` del `.env`
     (por defecto `dueno@saludvital.com` / `Dueno#2026`; cámbiala).
3. Frontend (otra terminal):
   ```
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
   Abre http://localhost:5173. Desde el celular (misma red WiFi) usa la dirección "Network" que muestra Vite.

### Inicio de sesión con Google
Crea un "ID de cliente de OAuth" (tipo Aplicación web) en Google Cloud Console > Credenciales, agrega
`http://localhost:5173` como origen autorizado y pega el ID en `GOOGLE_CLIENT_ID` (backend) y
`VITE_GOOGLE_CLIENT_ID` (frontend). Sin esto el sitio funciona igual con cuentas creadas en el sitio.

## Cumplimiento de los 17 puntos

| # | Requisito | Dónde está |
|---|-----------|-----------|
| 1 | Objetivo definido | Farmacia en línea: ventas, packs por enfermedad, orientación por síntomas e inventario para el dueño |
| 2 | Menú | `frontend/src/components/Header.jsx` (con menú tipo hamburguesa en celular) |
| 3 | CRUD con eliminación lógica | Medicamentos y packs: `DELETE` solo pone `activo = 0` y se puede restaurar (`medicamentosController.js`, panel del dueño > Medicamentos) |
| 4 | Frontend en React | `frontend/` |
| 5 | Backend en NodeJS | `backend/` |
| 6 | Validaciones | Backend: `express-validator` en cada ruta. Frontend: atributos `required`, `type`, `min`, `maxLength` y validación de contraseña |
| 7 | Reporte en PDF | Boleta de compra (`pdf/boleta.js`) e inventario (`pdf/inventario.js`) con `pdfkit` |
| 8 | Gráfico estadístico | Panel del dueño > Estadísticas (`Dashboard.jsx`, librería recharts): ventas por día y productos más vendidos |
| 9 | Contraseña débil/intermedio/fuerte y encriptada | `utils/password.js` + `PasswordStrength.jsx`; se rechaza la débil; se guarda con **bcrypt** |
| 10 | Login, permisos y CAPTCHA | JWT + roles `cliente` / `dueno` (`middlewares/auth.js`); CAPTCHA propio en imagen SVG (`utils/captcha.js`), de un solo uso |
| 11 | 3 intentos y bloqueo temporal | `authController.js`: al 3er fallo se bloquea la cuenta 5 minutos (`MAX_INTENTOS`, `BLOQUEO_MINUTOS`) |
| 12 | Olvidó su contraseña | Ver abajo |
| 13 | Log de acceso | Tabla `logs_acceso` (usuario, ip, evento, navegador, fecha y hora). Eventos: ingreso, salida, intento fallido, bloqueo, recuperación. El dueño lo ve en Panel > Accesos |
| 14 | Funciona en móvil | Diseño responsive (CSS adaptable, menú hamburguesa, tablas con scroll) |
| 15 | API documentada | Swagger en `/api-docs` (`config/swagger.js`) |
| 16 | GitHub | Sube la carpeta completa (los `.gitignore` ya excluyen `node_modules` y `.env`) |
| 17 | Sitio gratuito | Ver "Publicación" |

### Punto 12: ¿cómo se gestiona el olvido de contraseña?
1. El usuario pulsa "¿Olvidaste tu contraseña?" y escribe su correo.
2. El servidor genera un **token aleatorio de un solo uso**, guarda solo su **hash SHA-256** y lo hace vencer en 30 minutos.
3. Envía por correo un enlace `/restablecer/<token>` (con SMTP configurado en `.env`; sin SMTP, el enlace se imprime
   en la consola del backend y, con `MODO_DEMO=true`, aparece en pantalla para la demostración).
4. El usuario crea una nueva contraseña (también debe ser intermedia o fuerte). Se guarda encriptada, se borra el token
   y se quita cualquier bloqueo. La respuesta es la misma exista o no el correo, para no revelar qué correos están registrados.

## Funciones principales
- **Medicinas:** buscador (también en el encabezado) y filtro por categoría. El cliente solo ve "disponible/agotado".
- **Packs:** Gripe (2 Vitagrip + Vitamina C), Amígdalas (Amoxicilina + Ibuprofeno), Tos, Estómago y Alergia, con descuento.
- **Recomendador:** según los síntomas sugiere medicamentos de venta libre o un especialista. Los síntomas de alarma
  (dificultad para respirar, dolor de pecho, vómitos con sangre) derivan a emergencias; también sugiere ir al médico si
  los síntomas duran más de 3 días. Es orientativo y lo indica en pantalla.
- **Compra:** requiere cuenta. El servidor recalcula los precios y descuenta el stock en una transacción. Al finalizar se
  descarga la boleta en PDF; en "Mi cuenta" se puede volver a bajar.
- **Receta:** la amoxicilina (antibiótico) está marcada como "requiere receta". El recomendador nunca la sugiere y, al
  comprarla (sola o en el Pack Amígdalas), el cliente debe declarar que tiene receta; queda registrado en la boleta.
- **Dueño:** inventario con alertas de stock bajo y reporte PDF, CRUD de medicamentos, estadísticas y log de accesos.
  Todas estas rutas (`/api/admin/...`) responden 403 a cualquier otro usuario.

## Publicación (gratis)
Opciones habituales (verifica los planes gratuitos vigentes): **frontend** en Vercel o Netlify (`npm run build`, carpeta
`dist`, variable `VITE_API_URL=https://tu-backend/api`), **backend** en Render o similar, y una base MySQL gratuita en
un servicio como Aiven o Railway (importa `sql/farmacia.sql` y cambia las variables `DB_*`). En el backend define
`FRONTEND_URL` con la dirección del frontend publicado.

## Estructura
```
backend/src  config/ controllers/ middlewares/ pdf/ routes/ utils/ server.js
frontend/src components/ context/ pages/ (admin/) api.js App.jsx estilos.css
sql/farmacia.sql
```
Los precios y productos del script SQL son datos de ejemplo.
