const express = require('express');
const { DataTypes } = require('sequelize');
const sequelize = require('./db');

const app = express();
app.use(express.json());


const Usuario = sequelize.define('Usuario', {
  nombre: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false },
  telefono: { type: DataTypes.STRING },
  cargo: { type: DataTypes.STRING },
  bio: { type: DataTypes.TEXT }
});

// Sincronizar DB
sequelize.sync();

// --- API ENDPOINTS ---
app.get('/api/usuarios', async (req, res) => {
  const users = await Usuario.findAll();
  res.json(users);
});

app.post('/api/usuarios', async (req, res) => {
  const user = await Usuario.create(req.body);
  res.json(user);
});

app.delete('/api/usuarios/:id', async (req, res) => {
  await Usuario.destroy({ where: { id: req.params.id } });
  res.json({ success: true });
});

// --- FRONTEND  ---
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <title>CRUD Usuarios Render</title>
        <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-900 text-white p-10">
        <div class="max-w-4xl mx-auto">
            <h1 class="text-3xl font-bold mb-6 text-pink-500 text-center uppercase tracking-widest">Gestión de Usuarios</h1>
            
            <div class="bg-gray-800 p-6 rounded-xl mb-10 border border-gray-700">
                <div class="grid grid-cols-2 gap-4">
                    <input id="nombre" placeholder="Nombre" class="p-2 rounded bg-gray-700">
                    <input id="email" placeholder="Email" class="p-2 rounded bg-gray-700">
                    <input id="telefono" placeholder="Teléfono" class="p-2 rounded bg-gray-700">
                    <input id="cargo" placeholder="Cargo" class="p-2 rounded bg-gray-700">
                    <input id="bio" placeholder="Breve Bio" class="p-2 rounded bg-gray-700 col-span-2">
                </div>
                <button onclick="crearUsuario()" class="mt-4 w-full bg-pink-600 p-2 rounded font-bold hover:bg-pink-500">CREAR USUARIO</button>
            </div>

            <div id="lista" class="space-y-4"></div>
        </div>

        <script>
            async function cargarUsuarios() {
                const res = await fetch('/api/usuarios');
                const data = await res.json();
                const lista = document.getElementById('lista');
                lista.innerHTML = '';
                data.forEach(u => {
                    lista.innerHTML += \`
                        <div class="bg-gray-800 p-4 rounded-lg flex justify-between items-center border-l-4 border-blue-500">
                            <div>
                                <p class="font-bold text-blue-400">\${u.nombre} - \${u.cargo}</p>
                                <p class="text-xs text-gray-400">\${u.email} | \${u.telefono}</p>
                                <p class="text-sm italic">\${u.bio}</p>
                            </div>
                            <button onclick="eliminarUsuario(\${u.id})" class="text-red-500 font-bold">ELIMINAR</button>
                        </div>
                    \`;
                });
            }

            async function crearUsuario() {
                const body = {
                    nombre: document.getElementById('nombre').value,
                    email: document.getElementById('email').value,
                    telefono: document.getElementById('telefono').value,
                    cargo: document.getElementById('cargo').value,
                    bio: document.getElementById('bio').value
                };
                await fetch('/api/usuarios', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(body)
                });
                cargarUsuarios();
            }

            async function eliminarUsuario(id) {
                await fetch('/api/usuarios/' + id, { method: 'DELETE' });
                cargarUsuarios();
            }

            cargarUsuarios();
        </script>
    </body>
    </html>
  `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Online en puerto ' + PORT));