const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { pool } = require("./db");

const app = express();

// 1) CORS habilitado (requerimiento)
app.use(cors());

// JSON body parser
app.use(express.json({ limit: "1mb" }));

// (Opcional) Log de requests para debug rápido
app.use((req, _res, next) => {
  // Solo para endpoints relevantes
  if (req.path.startsWith("/posts")) {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    console.log("Content-Type:", req.headers["content-type"]);
  }
  next();
});

// Healthcheck simple
app.get("/", (_req, res) => {
  res.json({ ok: true, service: "likeme-server" });
});

/**
 * 3) Ruta GET /posts: devuelve registros desde PostgreSQL (requerimiento)
 */
app.get("/posts", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, titulo, img, descripcion, likes FROM posts ORDER BY id DESC;"
    );
    return res.json(rows);
  } catch (error) {
    console.error("GET /posts error:", error);
    return res.status(500).json({ error: "Error interno al obtener posts" });
  }
});

/**
 * Normaliza el body para soportar variantes típicas del front.
 * - Esperado: { titulo, img, descripcion }
 * - Variantes comunes:
 *   { title, image, description }
 *   { form: { titulo, img, descripcion } }
 */
function normalizePostBody(body) {
  const b = body || {};

  // Si viene anidado como { form: {...} } o { post: {...} }
  const candidate = b.form || b.post || b;

  const titulo = candidate.titulo ?? candidate.title ?? candidate.tittle; // por si viene mal escrito
  const img = candidate.img ?? candidate.image ?? candidate.url;
  const descripcion = candidate.descripcion ?? candidate.description ?? candidate.desc;

  return {
    titulo: typeof titulo === "string" ? titulo.trim() : titulo,
    img: typeof img === "string" ? img.trim() : img,
    descripcion: typeof descripcion === "string" ? descripcion.trim() : descripcion,
  };
}

/**
 * 4) Ruta POST /posts: recibe y almacena un post en PostgreSQL (requerimiento)
 */
app.post("/posts", async (req, res) => {
  try {
    // Debug: ver el body real que llega
    console.log("BODY RECIBIDO =>", req.body);

    // Si no viene JSON, express.json no lo parsea bien -> body vacío
    // Esto suele pasar si el front manda FormData o no envía Content-Type application/json.
    if (!req.is("application/json")) {
      // Ojo: axios normalmente sí envía application/json, pero esto ayuda a diagnosticar
      console.warn("POST /posts con Content-Type no JSON:", req.headers["content-type"]);
    }

    const { titulo, img, descripcion } = normalizePostBody(req.body);

    // Validación estricta (campos obligatorios)
    // Rechaza null/undefined y strings vacíos
    const missing = [];
    if (!titulo) missing.push("titulo");
    if (!img) missing.push("img");
    if (!descripcion) missing.push("descripcion");

    if (missing.length > 0) {
      return res.status(400).json({
        error: `Faltan campos obligatorios: ${missing.join(", ")}`,
        // Ayuda para debug en front (puedes quitarlo si no lo quieres)
        receivedKeys: req.body ? Object.keys(req.body) : [],
      });
    }

    const query = `
      INSERT INTO posts (titulo, img, descripcion, likes)
      VALUES ($1, $2, $3, 0)
      RETURNING id, titulo, img, descripcion, likes;
    `;

    const values = [titulo, img, descripcion];
    const { rows } = await pool.query(query, values);

    return res.status(201).json(rows[0]);
  } catch (error) {
    console.error("POST /posts error:", error);
    return res.status(500).json({ error: "Error interno al crear post" });
  }
});

/**
 * Extras para compatibilidad total con el front de apoyo
 */

// Dar like
app.put("/posts/like/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const { rows } = await pool.query(
      `UPDATE posts
       SET likes = COALESCE(likes, 0) + 1
       WHERE id = $1
       RETURNING id, titulo, img, descripcion, likes;`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Post no encontrado" });
    }

    return res.json(rows[0]);
  } catch (error) {
    console.error("PUT /posts/like/:id error:", error);
    return res.status(500).json({ error: "Error interno al dar like" });
  }
});

// Eliminar post
app.delete("/posts/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const { rowCount } = await pool.query("DELETE FROM posts WHERE id = $1;", [id]);

    if (rowCount === 0) {
      return res.status(404).json({ error: "Post no encontrado" });
    }

    return res.json({ ok: true });
  } catch (error) {
    console.error("DELETE /posts/:id error:", error);
    return res.status(500).json({ error: "Error interno al eliminar post" });
  }
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => {
  console.log(`likeme-server escuchando en http://localhost:${PORT}`);
});
