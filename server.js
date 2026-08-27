const express = require('express');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/usuarios', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT * FROM usuarios ORDER BY id');
    res.json(resultado.rows);
  } catch (err) {
    console.error('ERROR DB:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/usuarios/:id', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT * FROM usuarios WHERE id = $1', [req.params.id]);
    if (resultado.rows.length === 0) return res.status(404).json({ error: "Usuario no encontrado" });
    res.json(resultado.rows[0]);
  } catch (err) {
    console.error('ERROR DB:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/usuarios', async (req, res) => {
  const { nombre, email, edad } = req.body;
  if (!nombre || !email) {
    return res.status(400).json({ error: "nombre y email son obligatorios" });
  }
  try {
    const resultado = await pool.query(
      'INSERT INTO usuarios (nombre, email, edad) VALUES ($1, $2, $3) RETURNING *',
      [nombre, email, edad]
    );
    res.status(201).json(resultado.rows[0]);
  } catch (err) {
    console.error('ERROR DB:', err);
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/usuarios/:id', async (req, res) => {
  const { nombre, email, edad } = req.body;
  try {
    const resultado = await pool.query(
      'UPDATE usuarios SET nombre = $1, email = $2, edad = $3 WHERE id = $4 RETURNING *',
      [nombre, email, edad, req.params.id]
    );
    if (resultado.rows.length === 0) return res.status(404).json({ error: "Usuario no encontrado" });
    res.json(resultado.rows[0]);
  } catch (err) {
    console.error('ERROR DB:', err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/usuarios/:id', async (req, res) => {
  try {
    const resultado = await pool.query('DELETE FROM usuarios WHERE id = $1 RETURNING *', [req.params.id]);
    if (resultado.rows.length === 0) return res.status(404).json({ error: "Usuario no encontrado" });
    res.json({ mensaje: "Usuario eliminado" });
  } catch (err) {
    console.error('ERROR DB:', err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});