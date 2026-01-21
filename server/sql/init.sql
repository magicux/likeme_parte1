-- Desafío - Like Me (Parte I)
-- Instrucciones entregadas en el PDF para crear BD y tabla.
CREATE DATABASE likeme;

\c likeme;

CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(25),
  img VARCHAR(1000),
  descripcion VARCHAR(255),
  likes INT
);
