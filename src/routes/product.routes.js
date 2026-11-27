import { Router } from 'express';
import { productController } from '../controllers/product.controller.js';
import { validateId, validateProduct, validateProductPatch } from '../middlewares/validator.middleware.js';

const router = Router();

router.get('/',
  /* #swagger.tags = ['Products']
     #swagger.summary = 'Lister tous les produits'
     #swagger.responses[200] = { description: 'Liste des produits' }
  */
  productController.getAll);

router.get('/:id',
  /* #swagger.tags = ['Products']
     #swagger.summary = 'Obtenir un produit par ID'
     #swagger.parameters['id'] = { in: 'path', required: true, description: 'Identifiant du produit', '@schema': { type: 'integer', minimum: 1 } }
     #swagger.responses[200] = { description: 'Produit trouvé', content: { 'application/json': { schema: { $ref: '#/components/schemas/Product' } } } }
     #swagger.responses[400] = { description: 'Identifiant invalide' }
     #swagger.responses[404] = { description: 'Produit non trouvé' }
  */
  validateId, productController.getById);

router.post('/',
  /* #swagger.tags = ['Products']
     #swagger.summary = 'Créer un produit'
     #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ProductInput' } } } }
     #swagger.responses[201] = { description: 'Produit créé', content: { 'application/json': { schema: { $ref: '#/components/schemas/Product' } } } }
     #swagger.responses[400] = { description: 'Données invalides' }
  */
  validateProduct, productController.create);

router.put('/:id',
  /* #swagger.tags = ['Products']
     #swagger.summary = 'Mettre à jour un produit'
     #swagger.parameters['id'] = { in: 'path', required: true, description: 'Identifiant du produit', '@schema': { type: 'integer', minimum: 1 } }
     #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ProductInput' } } } }
     #swagger.responses[200] = { description: 'Produit mis à jour', content: { 'application/json': { schema: { $ref: '#/components/schemas/Product' } } } }
     #swagger.responses[400] = { description: 'Données invalides' }
     #swagger.responses[404] = { description: 'Produit non trouvé' }
  */
  validateId, validateProduct, productController.update);

router.patch('/:id',
  /* #swagger.tags = ['Products']
     #swagger.summary = 'Modifier partiellement un produit'
     #swagger.parameters['id'] = { in: 'path', required: true, description: 'Identifiant du produit', '@schema': { type: 'integer', minimum: 1 } }
     #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ProductPatch' } } } }
     #swagger.responses[200] = { description: 'Produit modifié', content: { 'application/json': { schema: { $ref: '#/components/schemas/Product' } } } }
     #swagger.responses[400] = { description: 'Données invalides' }
     #swagger.responses[404] = { description: 'Produit non trouvé' }
  */
  validateId, validateProductPatch, productController.patch);

router.delete('/:id',
  /* #swagger.tags = ['Products']
     #swagger.summary = 'Supprimer un produit'
     #swagger.parameters['id'] = { in: 'path', required: true, description: 'Identifiant du produit', '@schema': { type: 'integer', minimum: 1 } }
     #swagger.responses[204] = { description: 'Produit supprimé' }
     #swagger.responses[400] = { description: 'Identifiant invalide' }
     #swagger.responses[404] = { description: 'Produit non trouvé' }
  */
  validateId, productController.remove);

export default router;
