import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../src/app.js';

// le middleware d'erreur affiche la pile, on la masque pendant les tests
beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  console.error.mockRestore();
});

describe('Lecture des produits', () => {
  test('GET / renvoie le message de bienvenue', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Bienvenue sur l'API REST Product - LAB 5");
  });

  test('GET /api/products renvoie les 3 produits de départ', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBe(res.body.data.length);
    expect(res.body.data).toEqual([
      { id: 1, name: 'Laptop Pro', price: 1200.5, stock: 15 },
      { id: 2, name: 'Souris Sans Fil', price: 25.99, stock: 50 },
      { id: 3, name: 'Clavier Mécanique', price: 75, stock: 30 }
    ]);
  });

  test('GET /api/products/1 renvoie le Laptop Pro', async () => {
    const res = await request(app).get('/api/products/1');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual({ id: 1, name: 'Laptop Pro', price: 1200.5, stock: 15 });
  });

  test('GET /api/products/999 renvoie 404 produit non trouvé', async () => {
    const res = await request(app).get('/api/products/999');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toBe('Produit non trouvé');
    expect(res.body.error.status).toBe(404);
  });

  test('GET /api/products/1abc renvoie 400 identifiant invalide', async () => {
    const res = await request(app).get('/api/products/1abc');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors[0].msg).toBe('Identifiant invalide');
  });

  test('GET /api/products/0 renvoie 400', async () => {
    const res = await request(app).get('/api/products/0');
    expect(res.status).toBe(400);
    expect(res.body.errors[0].msg).toBe('Identifiant invalide');
  });

  test('une route inconnue renvoie 404 route non trouvée', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toBe('Route non trouvée');
  });
});

describe('Documentation Swagger', () => {
  test('GET /api-docs.json renvoie la spécification OpenAPI', async () => {
    const res = await request(app).get('/api-docs.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.0');
    expect(res.body.info.title).toBe('Product API');
    expect(res.body.paths).toHaveProperty(['/api/products']);
    expect(res.body.paths).toHaveProperty(['/api/products/{id}']);

    const operations = Object.values(res.body.paths)
      .reduce((total, path) => total + Object.keys(path).length, 0);
    expect(operations).toBe(6);
  });
});
