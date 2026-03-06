import axios from 'axios';
import crypto from 'crypto';

const GENIUSPAY_BASE_URL = process.env.GENIUSPAY_ENV === 'production'
  ? 'https://pay.genius.ci/api/v1/merchant'
  : 'https://pay.genius.ci/api/v1/merchant';

const geniusPayClient = axios.create({
  baseURL: GENIUSPAY_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': process.env.GENIUSPAY_API_KEY,
    'X-API-Secret': process.env.GENIUSPAY_API_SECRET,
  },
});

export const initiatePayment = async (orderData) => {
  try {
    const payload = {
      amount: orderData.total_fcfa,
      description: `Achat iTunes - Commande #${orderData._id}`,
      customer: {
        name: orderData.customer_name,
        email: orderData.customer_email,
        phone: orderData.customer_phone,
      },
      success_url: `${process.env.FRONTEND_URL}/confirmation/${orderData._id}?status=success`,
      error_url: `${process.env.FRONTEND_URL}/confirmation/${orderData._id}?status=error`,
      metadata: {
        order_id: orderData._id.toString(),
        customer_email: orderData.customer_email,
      },
    };

    const response = await geniusPayClient.post('/payments', payload);

    if (response.data.success) {
      return {
        success: true,
        payment_id: response.data.data.id,
        reference: response.data.data.reference,
        checkout_url: response.data.data.checkout_url,
      };
    } else {
      return {
        success: false,
        error: 'Erreur lors de l\'initialisation du paiement',
      };
    }
  } catch (error) {
    console.error('GeniusPay Error:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data?.detail || 'Erreur GeniusPay',
    };
  }
};

export const getPaymentStatus = async (reference) => {
  try {
    const response = await geniusPayClient.get(`/payments/${reference}`);
    
    if (response.data.success) {
      return {
        success: true,
        status: response.data.data.status,
        data: response.data.data,
      };
    } else {
      return {
        success: false,
        error: 'Paiement introuvable',
      };
    }
  } catch (error) {
    console.error('GeniusPay Error:', error.response?.data || error.message);
    return {
      success: false,
      error: 'Erreur lors de la récupération du statut',
    };
  }
};

export const verifyWebhookSignature = (timestamp, payload, signature, secret) => {
  const data = `${timestamp}.${JSON.stringify(payload)}`;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
};

export default {
  initiatePayment,
  getPaymentStatus,
  verifyWebhookSignature,
};
