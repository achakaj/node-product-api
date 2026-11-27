import { productService } from '../services/product.service.js';

// Le contrôleur gère seulement l'entrée et la sortie HTTP, la logique est dans le service
export const productController = {
  async getAll(req, res, next) {
    try {
      const products = await productService.getAllProducts();
      res.status(200).json({ success: true, count: products.length, data: products });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const id = Number(req.params.id);
      const product = await productService.getProductById(id);
      res.status(200).json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const { name, price, stock } = req.body;
      const product = await productService.createProduct({ name, price, stock });
      res.status(201).json({ success: true, message: 'Produit créé avec succès', data: product });
    } catch (error) {
      next(error);
    }
  },

  // PUT : remplacement complet, les trois champs sont obligatoires
  async update(req, res, next) {
    try {
      const id = Number(req.params.id);
      const { name, price, stock } = req.body;
      const product = await productService.updateProduct(id, { name, price, stock });
      res.status(200).json({ success: true, message: 'Produit mis à jour avec succès', data: product });
    } catch (error) {
      next(error);
    }
  },

  // PATCH : on part du produit existant et on ne remplace que les champs envoyés
  async patch(req, res, next) {
    try {
      const id = Number(req.params.id);
      const existing = await productService.getProductById(id);
      const body = req.body ?? {};
      const updated = { ...existing };
      for (const field of ['name', 'price', 'stock']) {
        if (field in body) {
          updated[field] = body[field];
        }
      }
      const product = await productService.updateProduct(id, updated);
      res.status(200).json({ success: true, message: 'Produit modifié partiellement avec succès', data: product });
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const id = Number(req.params.id);
      await productService.deleteProduct(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
};
