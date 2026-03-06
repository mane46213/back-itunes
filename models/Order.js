import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  customer_name: {
    type: String,
    required: true,
    trim: true
  },
  customer_email: {
    type: String,
    required: true,
    lowercase: true
  },
  customer_phone: {
    type: String,
    required: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  total_fcfa: {
    type: Number,
    required: true
  },
  payment_method: {
    type: String,
    trim: true
  },
  transaction_ref: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'delivered', 'cancelled'],
    default: 'pending'
  },
  itunes_codes: {
    type: [String],
    default: []
  },
  // GeniusPay fields
  geniuspay_payment_id: {
    type: String,
    trim: true
  },
  geniuspay_reference: {
    type: String,
    trim: true,
    index: true
  },
  geniuspay_checkout_url: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Order', orderSchema);
