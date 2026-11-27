# Lab 5 : API REST CRUD avec Node.js et Express.js

Master IAIDDWM, FST Marrakech - cours Développement Backend avec Java, Node.js et PHP.

API REST de gestion de produits écrite avec **Node.js** et **Express**, en modules ES (`"type": "module"`). La validation se fait avec **express-validator** et dans le modèle, les erreurs sont gérées par un middleware central, et la documentation **Swagger** est générée automatiquement avec **swagger-autogen**.

> Attention : les données sont **en mémoire**. Elles sont perdues à chaque redémarrage du serveur (on repart des 3 produits de départ).

## Prérequis

- Node.js 18 ou plus (LTS)
- npm

## Installation

```bash
npm install
cp .env.example .env      # facultatif, PORT=3000 par défaut
```

## Scripts

| Commande | Rôle |
|---|---|
| `npm start` | démarre le serveur (`node src/server.js`) |
| `npm run dev` | démarre avec rechargement automatique (`node --watch src/server.js`) |
| `npm run swagger` | génère `src/docs/swagger-output.json` (`node swagger.js`) |
| `npm test` | lance les tests Jest + supertest |

Au démarrage, `server.js` régénère d'abord la documentation Swagger, puis charge l'application et écoute sur le port 3000 (`Serveur démarré sur le port 3000`).

## Structure

```
node-product-api/
├── swagger.js                      génération de la doc Swagger
├── src/
│   ├── server.js                   point d'entrée : Swagger, puis démarrage du serveur
│   ├── app.js                      application Express (middlewares, routes, Swagger UI, 404, erreurs)
│   ├── routes/product.routes.js    URLs et verbes HTTP (avec les commentaires #swagger)
│   ├── controllers/product.controller.js   entrée et sortie HTTP
│   ├── services/product.service.js         logique métier
│   ├── repositories/product.repository.js  accès aux données (tableau en mémoire)
│   ├── models/product.model.js     structure d'un produit et validation
│   ├── middlewares/validator.middleware.js express-validator
│   ├── middlewares/error.middleware.js     gestion centralisée des erreurs
│   └── docs/swagger-output.json    documentation générée
├── tests/                          tests Jest + supertest
└── postman/                        collection et environnement Postman
```

Une requête traverse les couches dans cet ordre : route, middlewares de validation, contrôleur, service, repository.

L'application Express est dans `src/app.js` et `server.js` reste le point d'entrée. Ce découpage permet aux tests (supertest) d'importer l'application sans démarrer le serveur. Pour la même raison, `swagger.js` analyse `src/app.js` (où les routes sont montées) au lieu de `src/server.js`.

## Endpoints

Base : `http://localhost:3000`

| Méthode | URL | Description | Réponses |
|---|---|---|---|
| GET | / | message de bienvenue | 200 |
| GET | /api/products | lister tous les produits | 200 |
| GET | /api/products/:id | obtenir un produit par ID | 200, 400, 404 |
| POST | /api/products | créer un produit | 201, 400 |
| PUT | /api/products/:id | mettre à jour un produit (les 3 champs obligatoires) | 200, 400, 404 |
| PATCH | /api/products/:id | modifier partiellement un produit | 200, 400, 404 |
| DELETE | /api/products/:id | supprimer un produit | 204, 400, 404 |
| GET | /api-docs | interface Swagger UI | 200 |
| GET | /api-docs.json | spécification OpenAPI (JSON) | 200 |

Un produit a la forme `{ "id": 1, "name": "Laptop Pro", "price": 1200.5, "stock": 15 }`. Règles : `name` texte non vide, `price` nombre supérieur ou égal à 0, `stock` entier supérieur ou égal à 0.

**PUT ou PATCH** : PUT remplace le produit, il faut envoyer `name`, `price` et `stock`. PATCH part du produit existant et ne change que les champs envoyés.

## Exemples

```bash
# lister
curl http://localhost:3000/api/products
```
```json
{ "success": true, "count": 3, "data": [ { "id": 1, "name": "Laptop Pro", "price": 1200.5, "stock": 15 }, ... ] }
```

```bash
# créer
curl -X POST http://localhost:3000/api/products -H "Content-Type: application/json" \
  -d '{"name":"Tapis","price":10,"stock":5}'
```
```json
{ "success": true, "message": "Produit créé avec succès", "data": { "id": 4, "name": "Tapis", "price": 10, "stock": 5 } }
```

```bash
# remplacer (PUT)
curl -X PUT http://localhost:3000/api/products/1 -H "Content-Type: application/json" \
  -d '{"name":"Clavier Gamer","price":80,"stock":10}'

# modifier seulement le stock (PATCH) : le nom et le prix ne changent pas
curl -X PATCH http://localhost:3000/api/products/1 -H "Content-Type: application/json" -d '{"stock":20}'
```
```json
{ "success": true, "message": "Produit modifié partiellement avec succès", "data": { "name": "Clavier Gamer", "price": 80, "stock": 20, "id": 1 } }
```

```bash
# supprimer : 204, sans corps
curl -i -X DELETE http://localhost:3000/api/products/3
```

## Format des erreurs

Erreur de validation (express-validator) : **400** avec la liste des erreurs.

```bash
curl -X POST http://localhost:3000/api/products -H "Content-Type: application/json" -d '{"name":"","price":-1}'
```
```json
{
  "success": false,
  "errors": [
    { "type": "field", "value": "", "msg": "Le nom est obligatoire", "path": "name", "location": "body" },
    { "type": "field", "value": -1, "msg": "Le prix doit être un nombre positif ou nul", "path": "price", "location": "body" },
    { "type": "field", "msg": "Le champ stock est obligatoire", "path": "stock", "location": "body" }
  ]
}
```

Identifiant invalide (`/api/products/1abc`) : **400** avec `"msg": "Identifiant invalide"`.

Erreur du service (middleware d'erreur) : **404** si le produit n'existe pas.

```json
{ "success": false, "error": { "status": 404, "message": "Produit non trouvé" } }
```

Route inconnue (`/api/unknown`) : **404** `{ "success": false, "error": { "message": "Route non trouvée" } }`.

Erreur inattendue : **500** avec le message générique `"Erreur interne du serveur"` (le détail est affiché seulement dans la console du serveur).

## Swagger

- Interface : http://localhost:3000/api-docs
- Spécification JSON : http://localhost:3000/api-docs.json

La documentation est générée par `swagger.js` à partir des commentaires `#swagger` placés dans `src/routes/product.routes.js` (6 opérations, schémas `ProductInput`, `ProductPatch` et `Product`). Le bouton « Try it out » permet d'appeler l'API depuis le navigateur.

Remarque : le sujet du lab parle d'un titre « API Produits » pour l'interface, mais `swagger.js` utilise « Product API » comme indiqué dans le code du lab. C'est ce titre qui est conservé.

Le fichier `src/docs/swagger-output.json` est lu avec `fs` (il n'est pas importé), donc `npm run dev` ne redémarre pas en boucle quand il est réécrit.

## Tests

```bash
npm test
```

33 tests Jest + supertest dans `tests/` : lecture, création, mise à jour, suppression, erreurs de validation (400), produits et routes introuvables (404), différence entre PUT et PATCH, et tests unitaires du modèle.

Collection Postman : importer `postman/Lab5-API.postman_collection.json` et `postman/Lab5-env.postman_environment.json`, démarrer le serveur, puis lancer la collection (18 requêtes, chaque requête vérifie le statut et le corps). Avec Newman :

```bash
newman run postman/Lab5-API.postman_collection.json -e postman/Lab5-env.postman_environment.json
```

La collection ne modifie que le produit qu'elle crée, on peut donc la relancer sans redémarrer le serveur.

## Ce que j'ai appris

- **Architecture en couches** : routes, contrôleurs, services, repositories et modèles ont chacun un seul rôle, ce qui rend le code plus facile à lire et à tester.
- **Validation à deux niveaux** : express-validator vérifie la requête HTTP (champs présents, types, conversion avec `toInt` et `toFloat`), et le modèle `Product` vérifie les règles métier.
- **Gestion centralisée des erreurs** : les contrôleurs passent les erreurs à `next(error)`, et un seul middleware construit la réponse JSON avec le bon code.
- **Swagger généré automatiquement** : la documentation suit le code grâce aux commentaires dans les routes.

## Suite

- Remplacer le tableau en mémoire par une vraie base de données (MongoDB ou PostgreSQL)
- Compléter les tests unitaires Jest sur les services
- Ajouter une authentification JWT
