import Admin from '../models/Admin.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import jwt from 'jsonwebtoken';
import { sendItunesCode } from '../utils/emailService.js';

export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });

    if (!admin) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const isValidPassword = await admin.comparePassword(password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const token = jwt.sign(
      { id: admin._id, email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      admin: {
        id: admin._id,
        email: admin.email
      }
    });
  } catch (error) {
    console.error('Erreur lors de la connexion:', error);
    res.status(500).json({ error: 'Erreur lors de la connexion' });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;

    let query = {};
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('product')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error('Erreur lors de la récupération des commandes:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des commandes' });
  }
};

export const getOrderStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const deliveredOrders = await Order.countDocuments({ status: 'delivered' });
    
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayOrders = await Order.find({ createdAt: { $gte: todayStart } });
    const todayRevenue = todayOrders.reduce((sum, order) => sum + order.total_fcfa, 0);

    res.json({
      totalOrders,
      pendingOrders,
      deliveredOrders,
      todayRevenue
    });
  } catch (error) {
    console.error('Erreur lors du chargement des stats:', error);
    res.status(500).json({ error: 'Erreur lors du chargement des stats' });
  }
};

export const deliverOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { itunes_codes } = req.body;

    if (!itunes_codes || !Array.isArray(itunes_codes) || itunes_codes.length === 0) {
      return res.status(400).json({ error: 'Les codes iTunes sont requis' });
    }

    const order = await Order.findById(id).populate('product');

    if (!order) {
      return res.status(404).json({ error: 'Commande introuvable' });
    }

    if (order.status === 'delivered') {
      return res.status(400).json({ error: 'Cette commande a déjà été livrée' });
    }

    // Mettre à jour la commande
    order.status = 'delivered';
    order.itunes_codes = itunes_codes;
    order.updatedAt = Date.now();
    await order.save();

    // Réduire le stock
    order.product.stock -= order.quantity;
    await order.product.save();

    // Envoyer l'email
    try {
      await sendItunesCode({
        customer_email: order.customer_email,
        customer_name: order.customer_name,
        itunes_codes,
        product: order.product,
        total_fcfa: order.total_fcfa,
        created_at: order.createdAt
      });
    } catch (emailError) {
      console.warn('Email non envoyé mais commande validée:', emailError);
    }

    res.json(order);
  } catch (error) {
    console.error('Erreur lors de la livraison de la commande:', error);
    res.status(500).json({ error: 'Erreur lors de la livraison de la commande' });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByIdAndUpdate(
      id,
      { status: 'cancelled', updatedAt: Date.now() },
      { new: true }
    ).populate('product');

    if (!order) {
      return res.status(404).json({ error: 'Commande introuvable' });
    }

    res.json(order);
  } catch (error) {
    console.error('Erreur lors de l\'annulation de la commande:', error);
    res.status(500).json({ error: 'Erreur lors de l\'annulation de la commande' });
  }
};

export const getAllProductsAdmin = async (req, res) => {
  try {
    const products = await Product.find().sort({ amount_usd: 1 });
    res.json(products);
  } catch (error) {
    console.error('Erreur lors de la récupération des produits:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des produits' });
  }
};

