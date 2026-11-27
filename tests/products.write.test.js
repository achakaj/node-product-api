import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../src/app.js';

beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  console.error.mockRestore();
});

// crée un produit et renvoie ses données (avec l'id)
async function creerProduit(data = { name: 'Écran 27', price: 199.9, stock: 8 }) {
  const res = await request(app).post('/api/products').send(data);
  return res.body.data;
}

function messages(res) {
  return res.body.errors.map((e) => e.msg);
}

describe('POST /api/products', () => {
  test('crée un produit valide avec un nouvel id', async () => {
    const liste = await request(app).get('/api/products');
    const dernierId = liste.body.data[liste.body.data.length - 1].id;

    const res = await request(app)
      .post('/api/products')
      .send({ name: 'Casque Audio', price: 89.9, stock: 12 });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Produit créé avec succès');
    expect(res.body.data).toEqual({ id: dernierId + 1, name: 'Casque Audio', price: 89.9, stock: 12 });
  });

  test('le produit créé apparaît dans la liste et par son id', async () => {
    const produit = await creerProduit({ name: 'Webcam HD', price: 45, stock: 20 });

    const liste = await request(app).get('/api/products');
    expect(liste.body.data).toContainEqual(produit);

    const res = await request(app).get(`/api/products/${produit.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(produit);
  });

  test('refuse un nom vide, un prix négatif et un stock absent', async () => {
    const res = await request(app).post('/api/products').send({ name: '', price: -1 });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(messages(res)).toEqual(expect.arrayContaining([
      'Le nom est obligatoire',
      'Le prix doit être un nombre positif ou nul',
      'Le champ stock est obligatoire'
    ]));
  });

  test('refuse un stock décimal', async () => {
    const res = await request(app)
      .post('/api/products')
      .send({ name: 'Tapis', price: 10, stock: 2.5 });
    expect(res.status).toBe(400);
    expect(messages(res)).toContain('Le stock doit être un entier positif ou nul');
  });

  test('refuse un nom qui n\'est pas une chaîne', async () => {
    const res = await request(app)
      .post('/api/products')
      .send({ name: 123, price: 10, stock: 1 });
    expect(res.status).toBe(400);
    expect(messages(res)).toContain('Le nom doit être une chaîne de caractères');
  });

  test('refuse un corps vide avec les 3 champs obligatoires', async () => {
    const res = await request(app).post('/api/products');
    expect(res.status).toBe(400);
    expect(messages(res)).toEqual(expect.arrayContaining([
      'Le champ name est obligatoire',
      'Le champ price est obligatoire',
      'Le champ stock est obligatoire'
    ]));
  });
});

describe('PUT /api/products/:id', () => {
  test('met à jour un produit avec un corps complet', async () => {
    const produit = await creerProduit();
    const res = await request(app)
      .put(`/api/products/${produit.id}`)
      .send({ name: 'Écran 32', price: 299, stock: 4 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Produit mis à jour avec succès');
    expect(res.body.data).toEqual({ id: produit.id, name: 'Écran 32', price: 299, stock: 4 });
  });

  test('refuse un corps avec seulement le nom', async () => {
    const produit = await creerProduit();
    const res = await request(app)
      .put(`/api/products/${produit.id}`)
      .send({ name: 'Nouveau nom' });

    expect(res.status).toBe(400);
    expect(messages(res)).toEqual(expect.arrayContaining([
      'Le champ price est obligatoire',
      'Le champ stock est obligatoire'
    ]));
  });

  test('renvoie 404 pour un id inexistant', async () => {
    const res = await request(app)
      .put('/api/products/999')
      .send({ name: 'Fantôme', price: 1, stock: 1 });
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe('Produit non trouvé');
  });

  test('l\'id de l\'URL est prioritaire sur l\'id du corps', async () => {
    const produit = await creerProduit();
    const res = await request(app)
      .put(`/api/products/${produit.id}`)
      .send({ id: 500, name: 'Écran modifié', price: 150, stock: 2 });

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(produit.id);

    const ancien = await request(app).get('/api/products/500');
    expect(ancien.status).toBe(404);
  });
});

describe('DELETE /api/products/:id', () => {
  test('supprime un produit (204) puis il n\'est plus trouvé', async () => {
    const produit = await creerProduit();
    const res = await request(app).delete(`/api/products/${produit.id}`);
    expect(res.status).toBe(204);
    expect(res.text).toBe('');
    expect(res.body).toEqual({});

    const apres = await request(app).get(`/api/products/${produit.id}`);
    expect(apres.status).toBe(404);
  });

  test('renvoie 404 pour un id inexistant', async () => {
    const res = await request(app).delete('/api/products/999');
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe('Produit non trouvé');
  });

  test('renvoie 400 pour un id non numérique', async () => {
    const res = await request(app).delete('/api/products/abc');
    expect(res.status).toBe(400);
    expect(res.body.errors[0].msg).toBe('Identifiant invalide');
  });
});
