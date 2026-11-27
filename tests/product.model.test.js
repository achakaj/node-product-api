import { Product } from '../src/models/product.model.js';

describe('Modèle Product', () => {
  test('crée un produit valide', () => {
    const p = new Product('Laptop', 999.99, 3);
    expect(p).toEqual({ name: 'Laptop', price: 999.99, stock: 3 });
  });

  test('accepte un prix et un stock à 0', () => {
    expect(() => new Product('Gratuit', 0, 0)).not.toThrow();
  });

  test('refuse un nom vide ou composé d\'espaces', () => {
    expect(() => new Product('', 10, 1)).toThrow('Le nom du produit ne peut pas être vide.');
    expect(() => new Product('   ', 10, 1)).toThrow('Le nom du produit ne peut pas être vide.');
  });

  test('refuse un nom qui n\'est pas une chaîne', () => {
    expect(() => new Product(42, 10, 1)).toThrow('Le nom du produit ne peut pas être vide.');
  });

  test('refuse un prix négatif ou non fini', () => {
    const message = 'Le prix doit être un nombre fini supérieur ou égal à 0.';
    expect(() => new Product('Test', -1, 1)).toThrow(message);
    expect(() => new Product('Test', Infinity, 1)).toThrow(message);
    expect(() => new Product('Test', NaN, 1)).toThrow(message);
    expect(() => new Product('Test', '10', 1)).toThrow(message);
  });

  test('refuse un stock non entier ou négatif', () => {
    const message = 'Le stock doit être un entier supérieur ou égal à 0.';
    expect(() => new Product('Test', 10, 2.5)).toThrow(message);
    expect(() => new Product('Test', 10, -1)).toThrow(message);
    expect(() => new Product('Test', 10, undefined)).toThrow(message);
  });
});
