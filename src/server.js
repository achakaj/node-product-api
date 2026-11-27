import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const PORT = process.env.PORT || 3000;

// 1. on régénère la documentation Swagger (src/docs/swagger-output.json)
await import('../swagger.js');

// 2. on charge l'application seulement après, pour qu'elle lise le fichier à jour
const { default: app } = await import('./app.js');

app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
  console.log(`Documentation Swagger : http://localhost:${PORT}/api-docs`);
});
