import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../src/app.js';

beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  console.error.mockRestore();
});

async function creerProduit() {
  const res = await request(app)
    .post('/api/products')
    .send({ name: 'Imprimante', price: 149.99, stock: 6 });
  return res.body.data;
}

describe('PATCH /api/products/:id', () => {
  test('ne modifie que le stock envoyé', async () => {
    const produit = await creerProduit();
    const res = await request(app)
      .patch(`/api/products/${produit.id}`)
      .send({ stock: 20 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Produit modifié partiellement avec succès');
    expect(res.body.data).toEqual({ ...produit, stock: 20 });
  });

  test('refuse un prix négatif', async () => {
    const produit = await creerProduit();
    const res = await request(app)
      .patch(`/api/products/${produit.id}`)
      .send({ price: -3 });

    expect(res.status).toBe(400);
    expect(res.body.errors[0].msg).toBe('Le prix doit être un nombre positif ou nul');

    const apres = await request(app).get(`/api/products/${produit.id}`);
    expect(apres.body.data).toEqual(produit);
  });

  test('un corps vide laisse le produit inchangé', async () => {
    const produit = await creerProduit();
    const res = await request(app)
      .patch(`/api/products/${produit.id}`)
      .send({});

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(produit);
  });

  test('renvoie 404 pour un id inexistant', async () => {
    const res = await request(app)
      .patch('/api/products/999')
      .send({ stock: 1 });
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe('Produit non trouvé');
  });

  test('convertit un prix envoyé en chaîne en nombre', async () => {
    const produit = await creerProduit();
    const res = await request(app)
      .patch(`/api/products/${produit.id}`)
      .send({ price: '12.5' });

    expect(res.status).toBe(200);
    expect(res.body.data.price).toBe(12.5);
    expect(typeof res.body.data.price).toBe('number');
  });
});

describe('Différence entre PUT et PATCH', () => {
  test('PUT refuse {"stock":5} alors que PATCH l\'accepte', async () => {
    const produit = await creerProduit();

    const put = await request(app)
      .put(`/api/products/${produit.id}`)
      .send({ stock: 5 });
    expect(put.status).toBe(400);

    const patch = await request(app)
      .patch(`/api/products/${produit.id}`)
      .send({ stock: 5 });
    expect(patch.status).toBe(200);
    expect(patch.body.data).toEqual({ ...produit, stock: 5 });
  });
});
