import { Product } from '../models/product.model.js';
import { productRepository } from '../repositories/product.repository.js';

// Vérifie les règles du modèle ; une erreur de validation devient une erreur 400
function validateProduct(productData) {
  try {
    const { name, price, stock } = productData;
    new Product(name, price, stock).validate();
  } catch (error) {
    error.status = 400;
    throw error;
  }
}

export const productService = {
  async getAllProducts() {
    return productRepository.findAll();
  },

  async getProductById(id) {
    const product = await productRepository.findById(id);
    if (!product) {
      const error = new Error('Produit non trouvé');
      error.status = 404;
      throw error;
    }
    return product;
  },

  async createProduct(productData) {
    validateProduct(productData);
    return productRepository.create(productData);
  },

  async updateProduct(id, productData) {
    await this.getProductById(id); // 404 si le produit n'existe pas
    validateProduct(productData);
    return productRepository.update(id, productData);
  },

  async deleteProduct(id) {
    await this.getProductById(id);
    return productRepository.delete(id);
  }
};
