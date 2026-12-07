# Ziven Incident — Backend

API REST para la gestión de incidencias universitarias. Node.js + Express (ES Modules) + Supabase PostgreSQL + JWT.

## Puesta en marcha

```bash
npm install
cp .env.example .env        # completar DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
# 1. Ejecutar sql/schema.sql en Supabase > SQL Editor
npm run seed                # crea el admin único, 8 técnicos y (opcional) reportantes demo
npm run dev                 # o: npm start
```

Dependencias: `express`, `pg`, `jsonwebtoken`, `bcryptjs`, `dotenv`, `cors`, `helmet`, `express-rate-limit`.

## Estructura

```
src/
  config/       env.js, db.js (pool + transacciones), constants.js (roles, estados, flujo)
  routes/       auth, incidencias, tecnicos
  controllers/  capa HTTP delgada
  services/     lógica de negocio y SQL (estados.js = máquina de estados)
  middlewares/  auth (JWT), role (autorización), error (manejo centralizado)
  validators/   validación de body, params y query
  scripts/      seed.js
sql/schema.sql
```

## Roles y permisos

| Endpoint | reportante | admin |
|---|:-:|:-:|
| POST /api/auth/login | público | público |
| POST /api/incidencias | ✅ | ❌ |
| GET /api/incidencias | ❌ | ✅ |
| GET /api/incidencias/mias | ✅ (propias) | ✅ (vacío) |
| GET /api/incidencias/estadisticas | ❌ | ✅ |
| GET /api/incidencias/:id | solo si es suya | ✅ |
| PATCH /api/incidencias/:id/asignar | ❌ | ✅ |
| PATCH /api/incidencias/:id/estado | ❌ | ✅ |
| GET /api/tecnicos | ❌ | ✅ |

## Reglas de negocio (todas en el backend)

Flujo único: **Reportada → Asignada → En proceso → Resuelta**.

1. Toda incidencia nace como `Reportada` (el cliente no puede enviar el estado).
2. `PATCH /asignar` solo asigna el técnico (el estado sigue en `Reportada`). Se puede reasignar mientras esté `Reportada` o `Asignada`.
3. `PATCH /estado` a `Asignada` exige técnico asignado (`409 TECNICO_REQUERIDO`).
4. No se saltan estados (`409 SALTO_NO_PERMITIDO`); incluye `Resuelta` sin pasar por `En proceso`.
5. No se retrocede (`409 RETROCESO_NO_PERMITIDO`) ni se repite el estado (`409 ESTADO_SIN_CAMBIO`).
6. Solo el admin cambia estados y asigna técnicos (`403 PERMISO_DENEGADO`).
7. Cada cambio de estado se guarda en `historial_estados` dentro de la misma transacción, con bloqueo `FOR UPDATE` de la fila.
8. La BD añade restricciones `CHECK` como segunda barrera y un índice parcial que impide un segundo admin.

## Formato de respuestas

Éxito: `{ "ok": true, "data": ... }` · Error: `{ "ok": false, "error": { "code", "message", "details?" } }`

## Ejemplos

### POST /api/auth/login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ziven.edu","password":"CambiaEstaClave#2026"}'
```
```json
{
  "ok": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tipo": "Bearer",
    "expira_en": "8h",
    "usuario": { "id": 1, "nombre": "Administrador Ziven", "email": "admin@ziven.edu", "rol": "admin" }
  }
}
```
Error `401`: `{ "ok": false, "error": { "code": "CREDENCIALES_INVALIDAS", "message": "Credenciales inválidas" } }`

### POST /api/incidencias (reportante)
```bash
curl -X POST http://localhost:3000/api/incidencias \
  -H "Authorization: Bearer $TOKEN_REPORTANTE" -H "Content-Type: application/json" \
  -d '{"titulo":"Proyector sin imagen","descripcion":"El proyector del aula 204 no muestra imagen por HDMI.","ubicacion":"Edificio B, aula 204","categoria":"Equipos de cómputo","prioridad":"Alta"}'
```
`201 Created`
```json
{
  "ok": true,
  "data": {
    "id": 12, "titulo": "Proyector sin imagen",
    "descripcion": "El proyector del aula 204 no muestra imagen por HDMI.",
    "ubicacion": "Edificio B, aula 204", "categoria": "Equipos de cómputo", "prioridad": "Alta",
    "estado": "Reportada", "reportante_id": 2, "tecnico_id": null,
    "fecha_creacion": "2026-12-07T14:03:11.220Z", "fecha_actualizacion": "2026-12-07T14:03:11.220Z", "fecha_resolucion": null,
    "reportante": { "id": 2, "nombre": "Estudiante Demo" }, "tecnico": null
  }
}
```
Error `400` de validación:
```json
{
  "ok": false,
  "error": {
    "code": "VALIDACION", "message": "Datos de entrada inválidos",
    "details": [
      { "campo": "titulo", "mensaje": "Debe tener entre 5 y 150 caracteres" },
      { "campo": "prioridad", "mensaje": "Valor inválido. Permitidos: Baja, Media, Alta, Crítica" }
    ]
  }
}
```

### GET /api/incidencias (admin) — filtros: `estado`, `prioridad`, `categoria`, `tecnico_id`, `page`, `limit`
```bash
curl "http://localhost:3000/api/incidencias?estado=Reportada&page=1&limit=20" -H "Authorization: Bearer $TOKEN_ADMIN"
```
```json
{ "ok": true, "data": [ { "id": 12, "estado": "Reportada", "...": "..." } ],
  "paginacion": { "page": 1, "limit": 20, "total": 1, "total_paginas": 1 } }
```

### GET /api/incidencias/mias (reportante) — mismos parámetros de paginación y filtros

### GET /api/incidencias/:id
Incluye `historial`:
```json
{
  "ok": true,
  "data": {
    "id": 12, "estado": "Asignada", "tecnico": { "id": 3, "nombre": "Marco Quispe", "especialidad": "Equipos de cómputo" },
    "...": "...",
    "historial": [
      { "id": 1, "estado_anterior": "Reportada", "estado_nuevo": "Asignada", "usuario_id": 1,
        "usuario_nombre": "Administrador Ziven", "fecha_cambio": "2026-12-07T14:10:02.511Z" }
    ]
  }
}
```
`403` si un reportante pide una incidencia ajena · `404` si no existe · `400` si el ID no es un entero positivo.

### GET /api/tecnicos (admin)
```json
{ "ok": true, "data": [
  { "id": 1, "nombre": "Carlos Mendoza", "especialidad": "Electricidad" },
  { "id": 2, "nombre": "Lucía Fernández", "especialidad": "Redes e internet" }
] }
```

### PATCH /api/incidencias/:id/asignar (admin)
```bash
curl -X PATCH http://localhost:3000/api/incidencias/12/asignar \
  -H "Authorization: Bearer $TOKEN_ADMIN" -H "Content-Type: application/json" -d '{"tecnico_id":3}'
```
`200` con la incidencia actualizada (`tecnico_id: 3`, `estado` sin cambios). Errores: `404 TECNICO_NO_ENCONTRADO`, `409 ASIGNACION_NO_PERMITIDA` (si ya está `En proceso` o `Resuelta`).

### PATCH /api/incidencias/:id/estado (admin)
```bash
curl -X PATCH http://localhost:3000/api/incidencias/12/estado \
  -H "Authorization: Bearer $TOKEN_ADMIN" -H "Content-Type: application/json" -d '{"estado":"Asignada"}'
```
`200` con la incidencia actualizada. Errores de regla de negocio (`409`):
```json
{ "ok": false, "error": { "code": "TECNICO_REQUERIDO", "message": "No se puede pasar a \"Asignada\" sin un técnico asignado" } }
{ "ok": false, "error": { "code": "SALTO_NO_PERMITIDO", "message": "No se puede marcar como \"Resuelta\" sin haber pasado por \"En proceso\". El siguiente estado permitido es \"En proceso\"" } }
{ "ok": false, "error": { "code": "RETROCESO_NO_PERMITIDO", "message": "No se puede retroceder de \"En proceso\" a \"Asignada\"" } }
```
Con token de reportante: `403 PERMISO_DENEGADO`.

### GET /api/incidencias/estadisticas (admin)
```json
{
  "ok": true,
  "data": {
    "generado_en": "2026-12-07T14:30:00.000Z",
    "zona_horaria": "America/La_Paz",
    "hoy": { "fecha": "2026-12-07", "reportadas": 4, "resueltas": 2 },
    "totales": { "total": 37, "abiertas": 21, "sin_tecnico": 5, "urgentes_abiertas": 7, "tiempo_promedio_resolucion_horas": 18.45 },
    "por_estado": { "Reportada": 8, "Asignada": 6, "En proceso": 7, "Resuelta": 16 },
    "por_prioridad": { "Baja": 9, "Media": 15, "Alta": 10, "Crítica": 3 },
    "por_categoria": { "Infraestructura": 6, "Electricidad": 5, "...": 0 },
    "por_tecnico": [ { "id": 1, "nombre": "Carlos Mendoza", "especialidad": "Electricidad", "activas": 3, "resueltas": 5 } ],
    "ultimos_7_dias": [ { "fecha": "2026-12-01", "reportadas": 3, "resueltas": 1 }, "..." ]
  }
}
```
`hoy` alimenta el contador diario; `totales`, `por_*` y `ultimos_7_dias` alimentan los indicadores del panel.

## Códigos HTTP usados

`200` OK · `201` creado · `400` validación / JSON inválido · `401` sin token, token inválido/expirado o credenciales erróneas · `403` sin permisos · `404` recurso o ruta inexistente · `409` violación de regla de negocio · `413` cuerpo demasiado grande · `429` demasiados intentos de login · `500` error interno.

## Notas de seguridad

- El rol se lee de la BD en cada petición (no del token).
- Login con rate limit (10 intentos / 15 min) y comparación bcrypt con hash de relleno (anti-enumeración por tiempos).
- Consultas SQL 100 % parametrizadas; los campos permitidos se filtran explícitamente (sin mass assignment).
- Tablas con RLS activado para que no sean accesibles por la API pública de Supabase.
- No se incluye registro de usuarios: los reportantes se crean por seed o directamente en la BD.
