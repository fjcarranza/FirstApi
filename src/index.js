const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const OpenApiValidator = require('express-openapi-validator');
const path = require('path');

const app = express();
const port = 3000;

const users = new Map(); // almacén en memoria simple
users.set('1', { id: '1', name: 'Ana Pérez', age: 28, email: 'ana.perez@example.com' });
users.set('2', { id: '2', name: 'Luis Gómez', age: 35, email: 'luis.gomez@example.com' });
users.set('3', { id: '3', name: 'María Ruiz', age: 22, email: 'maria.ruiz@example.com' });
users.set('66', { id: '66', name: 'Usuario Prueba', age: 40, email: 'test66@example.com' }); 

const swaggerDocument = YAML.load(path.join(__dirname, '..', 'openapi.yaml'));

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use(express.json());

app.use(
    OpenApiValidator.middleware({
        apiSpec: swaggerDocument,
        validateRequests: true,
        validateResponses: true,
        ignorePaths: /.*\/docs.*/,     // Exclude docs from validation
    })
);

app.use((err, req, res, next) => {
    res.status(err.status || 500).json({
        message: err.message,
        errors: err.errors,
    });
});

app.get('/', (req, res) => {
    res.json({ message: 'Hello DESDE ARRANQUE!' });
});

app.post('/users', (req, res) => {
    const { name, age, email } = req.body || {};
    const id = Date.now().toString();
    const newUser = { id, name, age, email };
    users.set(id, newUser);
    res.status(201).json(newUser);
});

app.get('/users', (req, res) => {
    // devuelve la lista de usuarios (array) conforme al schema "Users"
    const allUsers = Array.from(users.values());
    console.clear()
    console.log(allUsers[0]);
    if (allUsers.length === 0) {
        return res.status(404).json({ message: 'Sin Usuarios para mostrar' });
    }
    res.status(200).json(allUsers);
   
});

app.get('/users/:id', (req, res) => {
    const userId = String(req.params.id);
    const user = users.get(userId);
    if (!user) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    res.status(200).json(user);
});

app.delete('/users/:id', (req, res) => {
    const id = String(req.params.id);
    if (!users.has(id)) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    users.delete(id);
    res.status(204).end();
});


app.post('/users/actualizaNombre/:id', (req, res) => {
    const id = String(req.params.id);
    const { name } = req.body || {};
    if (!users.has(id)) return res.status(404).json({ message: 'Usuario no encontrado' });
    if (!name) return res.status(400).json({ message: 'El campo name es requerido' });

    const user = users.get(id);
    user.name = name;
    users.set(id, user);
    res.status(200).json({ id: user.id, name: user.name });
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
