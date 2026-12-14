
-- ============================================================
-- COSMIC PASS - ROLLBACK DE DATOS DEMO
-- ELIMINA LOS REGISTROS DE LOS INSERT REALIZADOS
-- ============================================================

BEGIN;

-- 1. Asignaciones de RP
DELETE FROM public.rp_asignaciones
WHERE id_productora = 1000
  AND id_evento = 1002
  AND ticket_type_id = 1001
  AND rp_user_id = 20;

-- 2. Registros de estacionamiento
DELETE FROM public.parking_registros
WHERE id_productora = 1000
  AND id_evento = 1002
  AND placa = 'ABC-123-D';

-- 3. Imágenes del evento
DELETE FROM public.cat_images
WHERE id_productora = 1000
  AND id_evento = 1002
  AND tipo = 'imagen'
  AND url = 'images/cosmic.webp';

-- 4. Configuración de estacionamiento
DELETE FROM public.parking_config
WHERE id = 100
  AND id_productora = 1000
  AND id_evento = 1002;

-- 5. Tipos de boletos
DELETE FROM public.ticket_types
WHERE id = 1001
  AND id_evento = 1002
  AND id_productora = 1000;

-- 6. RP
DELETE FROM public.cat_rps
WHERE id_rp_user = 20
  AND id_productora = 1000
  AND created_by = 20;

-- 7. Galería histórica
DELETE FROM public.cat_galeria_historica
WHERE id = 100
  AND id_productora = 1000
  AND nombre_evento = 'Cosmic Festival Demo';

-- 8. Talleres
DELETE FROM public.cat_talleres
WHERE id = 100
  AND id_productora = 1000
  AND nombre = 'Taller Demo Cosmic';

-- 9. Mercancía
DELETE FROM public.cat_mercancia
WHERE id = 10
  AND id_productora = 1000
  AND nombre = 'Playera Cosmic';

-- 10. Relación productora - features
DELETE FROM public.rel_productora_features
WHERE id_productora = 1000
  AND id_feature = 1;

-- 11. Evento
DELETE FROM public.cat_events
WHERE id = 1002
  AND id_productora = 1000
  AND name = 'Evento Demo Cosmic';

-- 12. Usuario demo
-- Solo ejecutar si test_02 fue creado exclusivamente
-- para esta prueba y no tiene otras dependencias.
-- DELETE FROM public.cosmic_usuarios WHERE id = 20;

-- 13. Menú Dashboard
-- Verificar que este registro fue creado por esta prueba.
DELETE FROM public.cat_menus
WHERE nombre = 'Dashboard'
  AND ruta = '/dashboard.html';

-- 14. Feature Dashboard
DELETE FROM public.cat_features
WHERE id_features = 1
  AND name = 'Dashboard';

-- 15. Productora
-- OJO: el INSERT original utilizó ID 1001.
DELETE FROM public.cat_productoras
WHERE id = 1001
  AND name = 'Cosmic Space Demo';

COMMIT;

-- ============================================================
-- FIN DEL ROLLBACK
-- ============================================================

