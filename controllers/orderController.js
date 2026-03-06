import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { sendItunesCode } from '../utils/emailService.js';
import { initiatePayment, getPaymentStatus } from '../utils/geniusPayService.js';

export const createOrder = async (req, res) => {
  try {
    const {
      product_id,
      customer_name,
      customer_email,
      customer_phone,
      quantity,
      total_fcfa,
    } = req.body;

    // Validation des champs
    if (!product_id || !customer_name || !customer_email || !customer_phone || !quantity || !total_fcfa) {
      return res.status(400).json({ error: 'Tous les champs sont requis' });
    }

    // Vérifier le produit
    const product = await Product.findById(product_id);
    if (!product) {
      return res.status(404).json({ error: 'Produit introuvable' });
    }

    // Vérifier le stock
    if (product.stock < quantity) {
      return res.status(400).json({ error: 'Stock insuffisant' });
    }

    // Créer la commande
    const newOrder = new Order({
      product: product_id,
      customer_name,
      customer_email,
      customer_phone,
      quantity,
      total_fcfa,
      status: 'pending'
    });

    const savedOrder = await newOrder.save();
    
    // Initialiser le paiement GeniusPay
    const paymentResult = await initiatePayment(savedOrder);
    
    if (!paymentResult.success) {
      // Si GeniusPay échoue, annuler la commande
      await Order.deleteOne({ _id: savedOrder._id });
      return res.status(400).json({ 
        error: 'Erreur lors de l\'initialisation du paiement',
        details: paymentResult.error 
      });
    }

    // Mettre à jour la commande avec les infos GeniusPay
    savedOrder.geniuspay_payment_id = paymentResult.payment_id;
    savedOrder.geniuspay_reference = paymentResult.reference;
    savedOrder.geniuspay_checkout_url = paymentResult.checkout_url;
    await savedOrder.save();
    
    // Populer les données du produit dans la réponse
    await savedOrder.populate('product');

    res.status(201).json({
      order: savedOrder,
      checkout_url: paymentResult.checkout_url,
    });
  } catch (error) {
    console.error('Erreur lors de la création de la commande:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la commande' });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id).populate('product');

    if (!order) {
      return res.status(404).json({ error: 'Commande introuvable' });
    }

    res.json(order);
  } catch (error) {
    console.error('Erreur lors de la récupération de la commande:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de la commande' });
  }
};

export const checkPaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id).populate('product');

    if (!order) {
      return res.status(404).json({ error: 'Commande introuvable' });
    }

    // Si la commande n'a pas de référence GeniusPay, impossible de vérifier
    if (!order.geniuspay_reference) {
      return res.status(400).json({ error: 'Pas de paiement GeniusPay associé' });
    }

    // Vérifier le statut auprès de GeniusPay
    const paymentStatus = await getPaymentStatus(order.geniuspay_reference);

    if (paymentStatus.success) {
      res.json({
        order,
        payment_status: paymentStatus.status,
        payment_data: paymentStatus.data,
      });
    } else {
      res.status(400).json({
        error: 'Erreur lors de la vérification du paiement',
        details: paymentStatus.error,
      });
    }
  } catch (error) {
    console.error('Erreur lors de la vérification du paiement:', error);
    res.status(500).json({ error: 'Erreur lors de la vérification du paiement' });
  }
};
