-- =====================================================
-- Farmacia Salud Vital - Base de datos (MySQL / XAMPP)
-- Ejecutar completo en la pestaña SQL de phpMyAdmin.
-- El usuario DUEÑO se crea automáticamente al iniciar el
-- backend (ver .env: DUENO_EMAIL y DUENO_PASSWORD).
-- =====================================================
DROP DATABASE IF EXISTS farmacia;
CREATE DATABASE farmacia CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE farmacia;

-- ---------- Usuarios y seguridad ----------
CREATE TABLE usuarios (
 id INT AUTO_INCREMENT PRIMARY KEY,
 nombre VARCHAR(100) NOT NULL,
 email VARCHAR(100) NOT NULL UNIQUE,
 password_hash VARCHAR(100) NULL,              -- NULL si la cuenta es solo de Google
 google_id VARCHAR(50) NULL,
 rol ENUM('cliente','dueno') NOT NULL DEFAULT 'cliente',
 activo TINYINT(1) NOT NULL DEFAULT 1,
 intentos_fallidos INT NOT NULL DEFAULT 0,      -- control de intentos (máximo 3)
 bloqueado_hasta DATETIME NULL,                 -- bloqueo temporal tras 3 intentos
 token_recuperacion VARCHAR(64) NULL,           -- SHA-256 del token enviado por correo
 token_expira DATETIME NULL,
 creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE logs_acceso (
 id INT AUTO_INCREMENT PRIMARY KEY,
 usuario_id INT NULL,
 email VARCHAR(100) NOT NULL,
 ip VARCHAR(60) NOT NULL,
 evento ENUM('ingreso','salida','intento_fallido','bloqueo','recuperacion') NOT NULL,
 navegador VARCHAR(255) NOT NULL,
 fecha_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_fecha (fecha_hora)
) ENGINE=InnoDB;

-- ---------- Catálogo (CRUD con eliminación lógica: columna activo) ----------
CREATE TABLE medicamentos (
 id INT AUTO_INCREMENT PRIMARY KEY,
 nombre VARCHAR(100) NOT NULL,
 descripcion VARCHAR(250) NOT NULL,
 categoria VARCHAR(50) NOT NULL,
 precio DECIMAL(10,2) NOT NULL,                 -- en bolivianos (Bs.)
 stock INT NOT NULL DEFAULT 0,
 stock_minimo INT NOT NULL DEFAULT 5,
 requiere_receta TINYINT(1) NOT NULL DEFAULT 0,
 imagen VARCHAR(255) NULL,
 activo TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE packs (
 id INT AUTO_INCREMENT PRIMARY KEY,
 nombre VARCHAR(100) NOT NULL,
 enfermedad VARCHAR(60) NOT NULL,
 descripcion VARCHAR(250) NOT NULL,
 descuento DECIMAL(5,2) NOT NULL DEFAULT 10,    -- % de descuento sobre la suma de sus productos
 activo TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE pack_items (
 pack_id INT NOT NULL,
 medicamento_id INT NOT NULL,
 cantidad INT NOT NULL DEFAULT 1,
 PRIMARY KEY (pack_id, medicamento_id),
 FOREIGN KEY (pack_id) REFERENCES packs(id),
 FOREIGN KEY (medicamento_id) REFERENCES medicamentos(id)
) ENGINE=InnoDB;

-- ---------- Recomendador por síntomas ----------
CREATE TABLE sintomas (
 id INT AUTO_INCREMENT PRIMARY KEY,
 nombre VARCHAR(100) NOT NULL,
 alarma TINYINT(1) NOT NULL DEFAULT 0,          -- 1 = síntoma de alarma: se deriva a un médico
 especialista VARCHAR(80) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE sintoma_medicamento (
 sintoma_id INT NOT NULL,
 medicamento_id INT NOT NULL,
 PRIMARY KEY (sintoma_id, medicamento_id),
 FOREIGN KEY (sintoma_id) REFERENCES sintomas(id),
 FOREIGN KEY (medicamento_id) REFERENCES medicamentos(id)
) ENGINE=InnoDB;

-- ---------- Compras ----------
CREATE TABLE ventas (
 id INT AUTO_INCREMENT PRIMARY KEY,
 usuario_id INT NOT NULL,
 total DECIMAL(10,2) NOT NULL,
 receta_confirmada TINYINT(1) NOT NULL DEFAULT 0,
 telefono VARCHAR(20) NULL,
 direccion VARCHAR(200) NULL,
 fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;

CREATE TABLE detalle_ventas (
 id INT AUTO_INCREMENT PRIMARY KEY,
 venta_id INT NOT NULL,
 tipo ENUM('medicamento','pack') NOT NULL,
 referencia_id INT NOT NULL,
 descripcion VARCHAR(150) NOT NULL,
 precio_unitario DECIMAL(10,2) NOT NULL,
 cantidad INT NOT NULL,
 subtotal DECIMAL(10,2) NOT NULL,
 FOREIGN KEY (venta_id) REFERENCES ventas(id)
) ENGINE=InnoDB;

-- ---------- Datos de ejemplo (precios en Bs.) ----------
INSERT INTO medicamentos (nombre, descripcion, categoria, precio, stock, stock_minimo, requiere_receta, imagen) VALUES
('Paracetamol 500mg','Analgésico y antipirético para dolor leve y fiebre. Caja x 10 tabletas.','Analgésicos',8.00,120,20,0,'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80'),
('Ibuprofeno 400mg','Antiinflamatorio para dolor, inflamación y fiebre. Caja x 10 tabletas.','Analgésicos',12.00,80,15,0,'https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&w=400&q=80'),
('Amoxicilina 500mg','Antibiótico. Solo con receta médica. Caja x 12 cápsulas.','Antibióticos',25.00,40,10,1,'https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?auto=format&fit=crop&w=400&q=80'),
('Vitagrip (sobre)','Alivio de los síntomas de resfrío y gripe: congestión, fiebre y malestar general.','Resfrío y gripe',10.00,150,30,0,'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80'),
('Vitamina C 1000mg','Refuerzo de defensas. Tubo x 10 tabletas efervescentes.','Vitaminas',19.00,90,15,0,'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=400&q=80'),
('Jarabe para la tos','Jarabe expectorante y calmante de la tos. Frasco 120 ml.','Resfrío y gripe',28.00,45,10,0,'https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&w=400&q=80'),
('Loratadina 10mg','Antihistamínico para alergias. Caja x 10 tabletas.','Alergias',9.00,60,10,0,'https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?auto=format&fit=crop&w=400&q=80'),
('Omeprazol 20mg','Reduce la acidez y el ardor estomacal. Caja x 14 cápsulas.','Estómago',15.00,55,10,0,'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80'),
('Sales de rehidratación oral','Reposición de líquidos y sales en casos de diarrea. Sobre.','Estómago',6.00,100,25,0,'https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&w=400&q=80'),
('Pastillas para la garganta','Alivian la irritación y el dolor de garganta. Caja x 20.','Resfrío y gripe',14.00,70,15,0,'https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?auto=format&fit=crop&w=400&q=80'),
('Suero nasal fisiológico','Descongestiona y limpia la nariz. Frasco 30 ml.','Resfrío y gripe',18.00,50,10,0,'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=400&q=80'),
('Hioscina 10mg','Antiespasmódico para cólicos y dolor abdominal. Caja x 10.','Estómago',13.00,45,10,0,'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80'),
('Multivitamínico','Complejo de vitaminas y minerales. Frasco x 30.','Vitaminas',35.00,35,8,0,'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=400&q=80'),
('Crema hidratante','Cuidado diario de la piel. Pomo 100 g.','Cuidado de la piel',10.00,40,8,0,'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=400&q=80');
-- ids: 1 Paracetamol, 2 Ibuprofeno, 3 Amoxicilina, 4 Vitagrip, 5 Vit C, 6 Jarabe tos, 7 Loratadina,
--      8 Omeprazol, 9 Sales, 10 Past. garganta, 11 Suero nasal, 12 Hioscina, 13 Multivit, 14 Crema

INSERT INTO packs (nombre, enfermedad, descripcion, descuento) VALUES
('Pack Gripe','Gripe','2 Vitagrip + Vitamina C para combatir los síntomas de la gripe.',10),
('Pack Amígdalas','Amígdalas','Amoxicilina + Ibuprofeno para la inflamación de amígdalas. Requiere receta médica.',8),
('Pack Tos','Tos','Jarabe para la tos + pastillas para la garganta.',10),
('Pack Estómago','Malestar estomacal','2 sales de rehidratación + Hioscina + Omeprazol.',10),
('Pack Alergia','Alergia','Loratadina + suero nasal para estornudos y congestión.',10);

INSERT INTO pack_items (pack_id, medicamento_id, cantidad) VALUES
(1,4,2),(1,5,1),
(2,3,1),(2,2,1),
(3,6,1),(3,10,1),
(4,9,2),(4,12,1),(4,8,1),
(5,7,1),(5,11,1);

INSERT INTO sintomas (nombre, alarma, especialista) VALUES
('Fiebre',0,'Médico general'),
('Dolor de cabeza',0,'Neurólogo'),
('Dolor de garganta',0,'Otorrinolaringólogo'),
('Tos',0,'Neumólogo'),
('Congestión nasal / moco',0,'Otorrinolaringólogo'),
('Dolor muscular o malestar general',0,'Médico general'),
('Estornudos y picazón (alergia)',0,'Alergólogo'),
('Acidez o ardor de estómago',0,'Gastroenterólogo'),
('Diarrea',0,'Gastroenterólogo'),
('Dolor abdominal o cólicos',0,'Gastroenterólogo'),
('Dificultad para respirar',1,'Neumólogo (o emergencias)'),
('Dolor de pecho',1,'Cardiólogo (o emergencias)'),
('Vómitos persistentes o con sangre',1,'Gastroenterólogo (o emergencias)');

INSERT INTO sintoma_medicamento (sintoma_id, medicamento_id) VALUES
(1,1),(1,4),
(2,1),(2,2),
(3,10),(3,2),
(4,6),
(5,11),(5,4),
(6,2),(6,1),(6,4),
(7,7),(7,11),
(8,8),
(9,9),
(10,12);
