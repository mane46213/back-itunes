import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';
import Admin from './models/Admin.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/itunes-ci');
    console.log('✅ MongoDB connected');

    // Clear existing data
    await Product.deleteMany({});
    await Admin.deleteMany({});
    console.log('🗑️ Cleared existing data');

    // Seed Products
    const products = [
      {
        title: 'Carte iTunes 10€',
        amount_usd: 10,
        price_fcfa: 6500,
        stock: 16,
        isActive: true
      },
      {
        title: 'Carte iTunes 15€',
        amount_usd: 15,
        price_fcfa: 9750,
        stock: 12,
        isActive: true
      },
      {
        title: 'Carte iTunes 25€',
        amount_usd: 25,
        price_fcfa: 16250,
        stock: 50,
        isActive: true
      },
      {
        title: 'Carte iTunes 50€',
        amount_usd: 50,
        price_fcfa: 32500,
        stock: 50,
        isActive: true
      },
      {
        title: 'Carte iTunes 100€',
        amount_usd: 100,
        price_fcfa: 65000,
        stock: 25,
        isActive: true
      },
      {
        title: 'Carte iTunes 200€',
        amount_usd: 200,
        price_fcfa: 130000,
        stock: 15,
        isActive: true
      },
       {
        title: 'Carte iTunes 250€',
        amount_usd: 250,
        price_fcfa: 162500,
        stock: 10,
        isActive: true
      }
    ];

    const createdProducts = await Product.insertMany(products);
    console.log(`✅ Created ${createdProducts.length} products`);

    // Seed Admin user
    const admin = new Admin({
      email: 'admin@itunes-ci.com',
      password: 'Admin@1234'
    });
    await admin.save();
    console.log('✅ Created default admin user (admin@itunes-ci.com / Admin@1234)');

    console.log('\n✨ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
