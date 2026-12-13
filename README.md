# Rutas Vivas Comunitarias

### Descubre, conecta y vive nuestra cultura.

Plataforma web de turismo comunitario orientada a promover el patrimonio
cultural y natural de la region de Ayacucho, Peru.

## 1. Descripcion del proyecto

Rutas Vivas Comunitarias conecta a visitantes con atractivos turisticos,
prestadores de servicios y emprendimientos locales mediante una plataforma
web responsive.

El proyecto busca facilitar la planificacion de recorridos turisticos,
la consulta de experiencias y la gestion de solicitudes de reserva.

## 2. Objetivos

- Promover el turismo comunitario en Ayacucho.
- Difundir los atractivos culturales y naturales.
- Facilitar el acceso a experiencias turisticas.
- Conectar a visitantes con emprendedores locales.
- Digitalizar la gestion de reservas y disponibilidad.

## 3. Tecnologias utilizadas

| Componente | Tecnologia |
|---|---|
| Frontend | React |
| Herramienta de compilacion | Vite |
| Estilos | Tailwind CSS |
| Backend | NestJS |
| Entorno de ejecucion | Node.js |
| Lenguaje backend | TypeScript |
| Lenguaje frontend | JavaScript y JSX |
| Base de datos | PostgreSQL |
| Extension geografica | PostGIS |
| Mapas interactivos | Leaflet y OpenStreetMap |
| Autenticacion | JWT |
| Hash de contrasenas | bcrypt |
| Comunicacion | API REST |
| Control de versiones | Git y GitHub |
| Entorno de desarrollo | Visual Studio Code |
| Metodologia | Scrum |

## 4. Funcionalidades

### Visitantes

- Catalogo de rutas turisticas.
- Busqueda y filtros por categorias.
- Detalle de destinos.
- Mapas interactivos y puntos de interes.
- Registro e inicio de sesion.
- Catalogo de experiencias turisticas.
- Consulta de fechas, horarios y cupos.
- Solicitudes de reserva.
- Consulta y cancelacion de reservas.

### Prestadores turisticos

- Registro de emprendimientos mediante API.
- Gestion de experiencias mediante API.
- Gestion de disponibilidad mediante API.
- Confirmacion y rechazo de reservas mediante API.

### Administradores

- Autenticacion y autorizacion por roles.
- Aprobacion de prestadores mediante API.
- Consulta administrativa de reservas mediante API.

Las interfaces completas de prestadores y administradores
se encuentran en desarrollo.

## 5. Arquitectura tecnologica

```mermaid
flowchart TD
    A[Visitantes] --> D[Frontend React]
    B[Prestadores] --> D
    C[Administradores] --> D
    D --> E[API REST NestJS]
    E --> F[Autenticacion JWT]
    E --> G[Logica de negocio]
    G --> H[PostgreSQL]
    H --> I[PostGIS]
    D --> J[Leaflet y OpenStreetMap]
```

## 6. Estructura del proyecto

```text
rutas-vivas-comunitarias/
|-- backend/
|   |-- src/
|   |-- scripts/
|   |-- test/
|   |-- package.json
|   |-- .env.example
|-- frontend/
|   |-- public/
|   |-- src/
|   |-- package.json
|   |-- vite.config.js
|-- database/
|   |-- 01_schema.sql
|   |-- 02_seed.sql
|   |-- 03_queries.sql
|-- evidencias/
|-- .gitignore
|-- README.md
```

## 7. Requisitos de instalacion

- Node.js y npm compatibles con las dependencias.
- PostgreSQL 17.
- Extension PostGIS.
- Git.
- Visual Studio Code (opcional).

## 8. Configuracion de la base de datos

Crear una base de datos denominada rutas_vivas_db.

Habilitar PostGIS y ejecutar los scripts en el siguiente orden:

1. database/01_schema.sql
2. database/02_seed.sql
3. database/03_queries.sql

Configurar un usuario de aplicacion con permisos limitados.

## 9. Configuracion del backend

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Configurar las variables de entorno en el archivo .env,
incluyendo las credenciales de PostgreSQL y una clave JWT segura.

```powershell
npm run build
npm run start:prod
```

Direccion local:

http://127.0.0.1:3000/api/health

## 10. Configuracion del frontend

Desde otra terminal, ubicada en la raiz del proyecto:

```powershell
cd frontend
npm ci
npm run dev
```

Direccion local:

http://localhost:5173

## 11. Seguridad

- Autenticacion mediante JWT.
- Hash de contrasenas mediante bcrypt.
- Autorizacion basada en roles.
- Validacion de datos de entrada.
- Consultas SQL parametrizadas.
- Control transaccional de reservas.
- Control de concurrencia para los cupos.
- Variables de entorno excluidas del repositorio.

## 12. Validaciones tecnicas

- Compilacion del backend.
- Compilacion del frontend.
- Validacion mediante ESLint.
- Pruebas de autenticacion y autorizacion.
- Pruebas de endpoints REST.
- Pruebas de concurrencia de reservas.
- Validaciones de integridad de la base de datos.

Las pruebas funcionales finales de las interfaces web
se encuentran en proceso.

## 13. Vista principal

![Rutas Vivas Comunitarias](frontend/public/images/branding/hero-ayacucho.jpg)

## 14. Estado del proyecto

Proyecto academico en desarrollo.

El sistema cuenta con backend funcional, base de datos relacional
y geografica, autenticacion, catalogo turistico e interfaces web
para visitantes.

## 15. Contexto academico

Universidad Continental

Facultad de Ingenieria

Escuela Academico Profesional de Ingenieria de Sistemas e Informatica

Curso: Taller de Proyectos 2

Anio: 2026

---

Rutas Vivas Comunitarias - Turismo, cultura y tecnologia.
