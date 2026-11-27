import express from 'express';
import fs from 'node:fs';
import swaggerUi from 'swagger-ui-express';
import { errorHandler } from './middlewares/error.middleware.js';
import productRoutes from './routes/product.routes.js';

// L'application Express est dans ce fichier séparé pour que les tests (supertest)
// puissent l'importer sans démarrer le serveur. Le point d'entrée reste server.js.

const swaggerFile = new URL('./docs/swagger-output.json', import.meta.url);
const swaggerDocument = fs.existsSync(swaggerFile)
  ? JSON.parse(fs.readFileSync(swaggerFile, 'utf8'))
  : {};

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  // #swagger.ignore = true
  res.json({ message: "Bienvenue sur l'API REST Product - LAB 5" });
});

app.use('/api/products', productRoutes);

// documentation Swagger
app.get('/api-docs.json', (req, res) => {
  // #swagger.ignore = true
  res.json(swaggerDocument);
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// route inconnue
app.use((req, res) => {
  res.status(404).json({ success: false, error: { message: 'Route non trouvée' } });
});

// gestion des erreurs, toujours en dernier
app.use(errorHandler);

export default app;
