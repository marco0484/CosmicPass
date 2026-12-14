
-- ============================================================
-- COSMIC PASS
-- SCRIPT DE CARGA DE DATOS DEMO
-- MODO PRUEBA: TODOS LOS CAMBIOS SE REVIERTEN AL FINAL
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. PRODUCTORA
-- ------------------------------------------------------------
-- IMPORTANTE:
-- Se inserta la productora con ID 1001.
-- Revisar la observación al final: los registros siguientes
-- utilizan id_productora = 1000.

INSERT INTO public.cat_productoras (
    id,
    name
)
VALUES (
    1001,
    'Cosmic Space Demo'
)
RETURNING *;


-- ------------------------------------------------------------
-- 2. FEATURES
-- ------------------------------------------------------------
-- Se registra la característica Dashboard.

INSERT INTO public.cat_features (
    id_features,
    name,
    icon,
    level,
    ind_activo,
    subnivel
)
VALUES (
    1,
    'Dashboard',
    'layout-dashboard',
    1,
    1,
    0
)
RETURNING *;


-- ------------------------------------------------------------
-- 3. MENÚS
-- ------------------------------------------------------------
-- Se registra la opción Dashboard en el menú del sistema.
-- El ID se genera automáticamente.

INSERT INTO public.cat_menus (
    nombre,
    ruta,
    icono,
    orden,
    activo,
    tipo
)
VALUES (
    'Dashboard',
    '/dashboard.html',
    'layout-dashboard',
    1,
    TRUE,
    'ruta'
)
RETURNING *;


-- ------------------------------------------------------------
-- 4. USUARIO COSMIC
-- ------------------------------------------------------------
-- Creación mediante la función del sistema.
-- Usuario: test_02
-- Nombre: Eduardo Tenorio
-- Rol: admin
-- Productora asociada: 1000

SELECT public.crear_usuario_cosmic(
    'test_02',
    'Eduardo Tenorio',
    'admin',
    1000,
    'Mancha0484'
);


-- ------------------------------------------------------------
-- 5. EVENTOS
-- ------------------------------------------------------------
-- Se registra un evento de demostración.
-- ID del evento: 1002.

INSERT INTO public.cat_events (
    id,
    name,
    city,
    price,
    image,
    date,
    id_productora,
    ind_prioridad,
    ind_activo,
    date_end
)
VALUES (
    1002,
    'Evento Demo Cosmic',
    'CDMX',
    500,
    'images/cosmic.webp',
    '2027-06-19',
    1000,
    1,
    1,
    '2027-06-20'
)
RETURNING *;


-- ------------------------------------------------------------
-- 6. RELACIÓN PRODUCTORA - FEATURES
-- ------------------------------------------------------------
-- Se habilita Dashboard para la productora 1000.

INSERT INTO public.rel_productora_features (
    id_productora,
    id_feature
)
VALUES (
    1000,
    1
)
RETURNING *;


-- ------------------------------------------------------------
-- 7. MERCANCÍA
-- ------------------------------------------------------------
-- Se registra una playera de demostración.

INSERT INTO public.cat_mercancia (
    id,
    id_productora,
    nombre,
    descripcion,
    precio,
    imagen,
    categoria,
    activo
)
VALUES (
    10,
    1000,
    'Playera Cosmic',
    'Playera oficial de Cosmic Pass',
    350.00,
    'images/playera.webp',
    'Ropa',
    TRUE
)
RETURNING *;


-- ------------------------------------------------------------
-- 8. TALLERES
-- ------------------------------------------------------------
-- Se registra un taller de demostración.

INSERT INTO public.cat_talleres (
    id,
    id_productora,
    nombre,
    descripcion,
    imagen,
    fecha_inicio,
    fecha_fin,
    ubicacion,
    precio,
    cupo_maximo,
    activo
)
VALUES (
    100,
    1000,
    'Taller Demo Cosmic',
    'Taller de demostración',
    'images/taller.webp',
    '2027-06-19 10:00:00-06',
    '2027-06-19 13:00:00-06',
    'CDMX',
    250.00,
    30,
    TRUE
)
RETURNING *;


-- ------------------------------------------------------------
-- 9. GALERÍA HISTÓRICA
-- ------------------------------------------------------------
-- Se registra un evento en la galería histórica.

INSERT INTO public.cat_galeria_historica (
    id,
    id_productora,
    nombre_evento,
    descripcion,
    ciudad,
    fecha_evento,
    imagen_url,
    orden,
    activo
)
VALUES (
    100,
    1000,
    'Cosmic Festival Demo',
    'Galería histórica de eventos Cosmic',
    'CDMX',
    '2026-12-01',
    'images/cosmic-festival.webp',
    1,
    TRUE
)
RETURNING *;


-- ------------------------------------------------------------
-- 10. RP
-- ------------------------------------------------------------
-- Se vincula el usuario 20 como RP de la productora 1000.
-- También se utiliza como usuario creador.

INSERT INTO public.cat_rps (
    id_rp_user,
    nombre,
    telefono,
    instagram,
    id_productora,
    activo,
    created_by
)
VALUES (
    20,
    'Eduardo Tenorio',
    '5512345678',
    '@eduardotenorio',
    1000,
    TRUE,
    20
)
RETURNING *;


-- ------------------------------------------------------------
-- 11. TIPOS DE BOLETOS
-- ------------------------------------------------------------
-- Se crea el boleto GENERAL para el evento 1002.

INSERT INTO public.ticket_types (
    id,
    id_evento,
    id_productora,
    tipo_ticket,
    desc_ticket,
    precio,
    stock_disponible,
    fecha_inicio,
    fecha_fin,
    ind_activo,
    detalle_pago
)
VALUES (
    1001,
    1002,
    1000,
    'GENERAL',
    'Acceso general al evento Cosmic',
    500.00,
    100,
    '2027-06-19 10:00:00',
    '2027-06-20 23:59:00',
    1,
    'Pago mediante transferencia o Mercado Pago'
)
RETURNING *;


-- ------------------------------------------------------------
-- 12. CONFIGURACIÓN DE ESTACIONAMIENTO
-- ------------------------------------------------------------
-- Capacidad total: 50 vehículos.
-- Evento: 1002.

INSERT INTO public.parking_config (
    id,
    id_productora,
    id_evento,
    capacidad_total,
    activo
)
VALUES (
    100,
    1000,
    1002,
    50,
    TRUE
)
RETURNING *;


-- ------------------------------------------------------------
-- 13. IMÁGENES DEL EVENTO
-- ------------------------------------------------------------
-- Tipo permitido por CHECK: imagen o video.
-- Se utiliza imagen.

INSERT INTO public.cat_images (
    id_productora,
    id_evento,
    tipo,
    url,
    descripcion,
    orden,
    activo
)
VALUES (
    1000,
    1002,
    'imagen',
    'images/cosmic.webp',
    'Imagen principal del evento Cosmic',
    1,
    TRUE
)
RETURNING *;


-- ------------------------------------------------------------
-- 14. REGISTROS DE ESTACIONAMIENTO
-- ------------------------------------------------------------
-- Se registra un vehículo dentro del estacionamiento.
-- Usuario que registra: 20.

INSERT INTO public.parking_registros (
    id_productora,
    id_evento,
    placa,
    vehiculo,
    color,
    espacio,
    estado,
    registrado_por
)
VALUES (
    1000,
    1002,
    'ABC-123-D',
    'Volkswagen Jetta',
    'Gris',
    'A-01',
    'dentro',
    20
)
RETURNING *;


-- ------------------------------------------------------------
-- 15. ASIGNACIONES DE RP
-- ------------------------------------------------------------
-- Se asignan 10 boletos GENERAL al RP 20.
-- Tipo de boleto: 1001.
-- Evento: 1002.

INSERT INTO public.rp_asignaciones (
    id_productora,
    id_evento,
    ticket_type_id,
    rp_user_id,
    cantidad_asignada,
    activo,
    created_by
)
VALUES (
    1000,
    1002,
    1001,
    20,
    10,
    TRUE,
    20
)
RETURNING *;


-- ============================================================
-- FIN DE PRUEBA
-- ============================================================
-- ROLLBACK DESHACE TODAS LAS INSERCIONES ANTERIORES.
-- NO QUEDAN CAMBIOS CONFIRMADOS EN LA BASE DE DATOS.

ROLLBACK;

-- ============================================================
-- FIN DEL SCRIPT
-- ============================================================
