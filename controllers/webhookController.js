import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { sendItunesCode } from '../utils/emailService.js';
import crypto from 'crypto';

// Vérifier la signature du webhook
const verifyWebhookSignature = (timestamp, payload, signature, secret) => {
  const data = `${timestamp}.${JSON.stringify(payload)}`;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('hex');
  
  return signature === expectedSignature;
};

export const handleWebhook = async (req, res) => {
  try {
    // Récupérer les headers
    const signature = req.headers['x-webhook-signature'];
    const timestamp = req.headers['x-webhook-timestamp'];
    const event = req.headers['x-webhook-event'];
    const environment = req.headers['x-webhook-environment'];

    // Vérifier la signature
    const secret = process.env.GENIUSPAY_WEBHOOK_SECRET;
    if (!verifyWebhookSignature(timestamp, req.body, signature, secret)) {
      console.error('Invalid webhook signature');
      return res.status(401).json({ error: 'Invalid signature' });
    }

    // Vérifier le timestamp (protection contre les replay attacks)
    const now = Math.floor(Date.now() / 1000);
    const webhookTime = parseInt(timestamp);
    
    if (Math.abs(now - webhookTime) > 300) { // 5 minutes
      console.error('Webhook timestamp too old');
      return res.status(400).json({ error: 'Timestamp too old' });
    }

    // Traiter le webhook selon le type d'événement
    switch (event) {
      case 'payment.success':
        await handlePaymentSuccess(req.body);
        break;
      case 'payment.failed':
        await handlePaymentFailed(req.body);
        break;
      case 'payment.cancelled':
        await handlePaymentCancelled(req.body);
        break;
      case 'payment.expired':
        await handlePaymentExpired(req.body);
        break;
      default:
        console.log(`Unknown webhook event: ${event}`);
    }

    // Retourner une réponse de succès
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

const handlePaymentSuccess = async (payload) => {
  const { data } = payload;
  
  try {
    // Trouver la commande par la référence GeniusPay
    const order = await Order.findOne({
      geniuspay_reference: data.reference
    }).populate('product');

    if (!order) {
      console.error(`Order not found for payment reference: ${data.reference}`);
      return;
    }

    // Mettre à jour le statut de la commande
    order.status = 'paid';
    order.payment_method = data.provider || data.payment_method;
    order.transaction_ref = data.reference;
    order.updatedAt = new Date();
    await order.save();

    // Réduire le stock
    const product = order.product;
    product.stock -= order.quantity;
    await product.save();

    console.log(`Payment successful for order ${order._id}`);
  } catch (error) {
    console.error('Error handling payment success:', error);
  }
};

const handlePaymentFailed = async (payload) => {
  const { data } = payload;

  try {
    const order = await Order.findOne({
      geniuspay_reference: data.reference
    });

    if (!order) {
      console.error(`Order not found for payment reference: ${data.reference}`);
      return;
    }

    // Annuler la commande
    order.status = 'cancelled';
    order.updatedAt = new Date();
    await order.save();

    console.log(`Payment failed for order ${order._id}`);
  } catch (error) {
    console.error('Error handling payment failed:', error);
  }
};

const handlePaymentCancelled = async (payload) => {
  const { data } = payload;

  try {
    const order = await Order.findOne({
      geniuspay_reference: data.reference
    });

    if (!order) {
      console.error(`Order not found for payment reference: ${data.reference}`);
      return;
    }

    // Annuler la commande
    order.status = 'cancelled';
    order.updatedAt = new Date();
    await order.save();

    console.log(`Payment cancelled for order ${order._id}`);
  } catch (error) {
    console.error('Error handling payment cancelled:', error);
  }
};

const handlePaymentExpired = async (payload) => {
  const { data } = payload;

  try {
    const order = await Order.findOne({
      geniuspay_reference: data.reference
    });

    if (!order) {
      console.error(`Order not found for payment reference: ${data.reference}`);
      return;
    }

    // Annuler la commande
    order.status = 'cancelled';
    order.updatedAt = new Date();
    await order.save();

    console.log(`Payment expired for order ${order._id}`);
  } catch (error) {
    console.error('Error handling payment expired:', error);
  }
};
