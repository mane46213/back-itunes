import Product from '../models/Product.js';
import { body, validationResult } from 'express-validator';

export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true }).sort({ amount_usd: 1 });
    res.json(products);
  } catch (error) {
    console.error('Erreur lors de la récupération des produits:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des produits' });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ error: 'Produit introuvable' });
    }

    res.json(product);
  } catch (error) {
    console.error('Erreur lors de la récupération du produit:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du produit' });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { title, amount_usd, price_fcfa, stock } = req.body;

    const newProduct = new Product({
      title,
      amount_usd,
      price_fcfa,
      stock,
      isActive: true
    });

    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    console.error('Erreur lors de la création du produit:', error);
    res.status(500).json({ error: 'Erreur lors de la création du produit' });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, amount_usd, price_fcfa, stock, isActive } = req.body;

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      {
        title,
        amount_usd,
        price_fcfa,
        stock,
        isActive,
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ error: 'Produit introuvable' });
    }

    res.json(updatedProduct);
  } catch (error) {
    console.error('Erreur lors de la mise à jour du produit:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du produit' });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedProduct = await Product.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!deletedProduct) {
      return res.status(404).json({ error: 'Produit introuvable' });
    }

    res.json({ message: 'Produit désactivé avec succès', product: deletedProduct });
  } catch (error) {
    console.error('Erreur lors de la suppression du produit:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression du produit' });
  }
};
