# Desafío - Like Me (Parte I)

Este repositorio incluye:

- **Cliente React (Vite)** provisto por el archivo de apoyo (en la raíz del proyecto).
- **Servidor Express (Node.js)** implementado para cumplir el desafío (carpeta `server/`).

## Requisitos

- Node.js 16+ (recomendado 18+)
- PostgreSQL 12+

## 1) Base de datos (PostgreSQL)

Puedes usar el script incluido en: `server/sql/init.sql`

### Opción A: Ejecutar script (psql)

1. Abre terminal y ejecuta:

```bash
psql -U postgres -f server/sql/init.sql
```

> Si tu usuario no es `postgres`, reemplázalo por el tuyo.

### Opción B: Manual

En `psql`:

```sql
CREATE DATABASE likeme;

\c likeme;

CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(25),
  img VARCHAR(1000),
  descripcion VARCHAR(255),
  likes INT
);
```

## 2) Servidor (Express)

1. Entra a la carpeta del servidor:

```bash
cd server
```

2. Crea tu archivo `.env` (puedes copiar el ejemplo):

```bash
cp .env.example .env
```

3. Edita `.env` y ajusta credenciales de PostgreSQL:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=likeme
DB_USER=postgres
DB_PASSWORD=tu_password
```

4. Instala dependencias y levanta el servidor:

```bash
npm install
npm start
```

Servidor en: `http://localhost:3000`

### Endpoints

- `GET /posts` (requerido)
- `POST /posts` (requerido)
- `PUT /posts/like/:id` (extra para que el front funcione completo)
- `DELETE /posts/:id` (extra para que el front funcione completo)

## 3) Cliente (React)

En otra terminal (desde la raíz del proyecto):

```bash
npm install
npm run dev
```

Abre la URL que entrega Vite (típicamente `http://localhost:5173`) y prueba agregar posts.

## Checklist de cumplimiento (vs. Requerimientos del PDF)

- [x] **(1)** CORS habilitado en el servidor usando paquete `cors` (`server/index.js`).
- [x] **(2)** Conexión e interacción con PostgreSQL usando paquete `pg` (`server/db.js`).
- [x] **(3)** Ruta **GET** con Express para devolver registros desde PostgreSQL (`GET /posts`).
- [x] **(4)** Ruta **POST** con Express para recibir y almacenar un nuevo registro en PostgreSQL (`POST /posts`).
