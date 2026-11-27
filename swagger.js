import swaggerAutogen from 'swagger-autogen';
import fs from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Génère src/docs/swagger-output.json à partir des routes et des commentaires #swagger.
// Lancé à la main (npm run swagger) ou au démarrage du serveur (import dans server.js).

const projectRoot = dirname(fileURLToPath(import.meta.url));

const doc = {
  info: {
    title: 'Product API',
    version: '1.0.0',
    description: "Documentation de l'API REST de gestion des produits"
  },
  servers: [{ url: 'http://localhost:3000', description: 'Serveur local' }],
  tags: [{ name: 'Products', description: 'Gestion des produits' }],
  components: {
    // '@schemas' : schémas JSON écrits tels quels dans la spécification
    '@schemas': {
      ProductInput: {
        type: 'object',
        required: ['name', 'price', 'stock'],
        properties: {
          name: { type: 'string', example: 'Écran 24 pouces' },
          price: { type: 'number', minimum: 0, example: 199.99 },
          stock: { type: 'integer', minimum: 0, example: 10 }
        }
      },
      ProductPatch: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Écran 24 pouces' },
          price: { type: 'number', minimum: 0, example: 199.99 },
          stock: { type: 'integer', minimum: 0, example: 10 }
        }
      },
      Product: {
        allOf: [
          { $ref: '#/components/schemas/ProductInput' },
          { type: 'object', properties: { id: { type: 'integer', example: 1 } } }
        ]
      }
    }
  }
};

// les routes sont montées dans src/app.js (application séparée de server.js pour les tests)
const outputFile = './src/docs/swagger-output.json';
const endpointsFiles = ['./src/app.js'];

const previousDir = process.cwd();
try {
  // swagger-autogen résout les chemins depuis le dossier courant
  process.chdir(projectRoot);
  await swaggerAutogen({ openapi: '3.0.0' })(outputFile, endpointsFiles, doc);

  // router.get('/') donne le chemin "/api/products/" : on retire la barre finale
  const spec = JSON.parse(fs.readFileSync(outputFile, 'utf8'));
  const paths = {};
  for (const [path, operations] of Object.entries(spec.paths)) {
    paths[path.length > 1 ? path.replace(/\/$/, '') : path] = operations;
  }
  spec.paths = paths;
  fs.writeFileSync(outputFile, JSON.stringify(spec, null, 2));
} finally {
  process.chdir(previousDir);
}
