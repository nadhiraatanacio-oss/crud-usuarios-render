const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// "Base de datos" en memoria
let usuarios = [
  { id: 1, nombre: "Alejandra Atanacio", email: "ale@example.com", edad: 20 }
];
let siguienteId = 2;

// Listar todos los usuarios
app.get('/api/usuarios', (req, res) => {
  res.json(usuarios);
});

// Obtener un usuario por id
app.get('/api/usuarios/:id', (req, res) => {
  const usuario = usuarios.find(u => u.id === parseInt(req.params.id));
  if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });
  res.json(usuario);
});

// Crear usuario
app.post('/api/usuarios', (req, res) => {
  const { nombre, email, edad } = req.body;
  if (!nombre || !email) {
    return res.status(400).json({ error: "nombre y email son obligatorios" });
  }
  const nuevoUsuario = { id: siguienteId++, nombre, email, edad };
  usuarios.push(nuevoUsuario);
  res.status(201).json(nuevoUsuario);
});

// Actualizar usuario
app.put('/api/usuarios/:id', (req, res) => {
  const usuario = usuarios.find(u => u.id === parseInt(req.params.id));
  if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });

  const { nombre, email, edad } = req.body;
  if (nombre !== undefined) usuario.nombre = nombre;
  if (email !== undefined) usuario.email = email;
  if (edad !== undefined) usuario.edad = edad;

  res.json(usuario);
});

// Eliminar usuario
app.delete('/api/usuarios/:id', (req, res) => {
  const index = usuarios.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Usuario no encontrado" });

  usuarios.splice(index, 1);
  res.json({ mensaje: "Usuario eliminado" });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});