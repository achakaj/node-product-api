// Accès aux données : un simple tableau en mémoire (les données sont perdues au redémarrage)
const products = [
  { id: 1, name: 'Laptop Pro', price: 1200.5, stock: 15 },
  { id: 2, name: 'Souris Sans Fil', price: 25.99, stock: 50 },
  { id: 3, name: 'Clavier Mécanique', price: 75.0, stock: 30 }
];

export const productRepository = {
  async findAll() {
    return products;
  },

  async findById(id) {
    return products.find((p) => p.id === id);
  },

  async create(productData) {
    const newId = products.length > 0 ? products[products.length - 1].id + 1 : 1;
    const product = { id: newId, ...productData };
    products.push(product);
    return product;
  },

  async update(id, productData) {
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return null;
    // l'id de l'URL est prioritaire sur un éventuel id dans le corps
    products[index] = { ...productData, id };
    return products[index];
  },

  async delete(id) {
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return false;
    products.splice(index, 1);
    return true;
  }
};
