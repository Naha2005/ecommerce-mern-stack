import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import connectDB from '../config/db.js';

dotenv.config();

// Ensure db connects
connectDB();

const seedData = async () => {
  try {
    // Clear out current database records
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    console.log('Database cleared.');

    // 1. Create standard users
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const users = await User.insertMany([
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: hashedPassword,
        isAdmin: true,
      },
      {
        name: 'John Doe',
        email: 'user@example.com',
        password: hashedPassword,
        isAdmin: false,
        recentlyViewed: [],
      },
    ]);

    const adminUser = users[0]._id;

    // 2. Create products list
    const sampleProducts = [
      {
        user: adminUser,
        name: 'Apex Wireless Gaming Headset',
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60',
        brand: 'Acoustic Labs',
        category: 'Audio',
        description: 'Immerse yourself in ultra-low latency wireless sound with 40mm drivers, customized 3D spatial audio, dynamic RGB illumination, and memory-foam ear cushions perfect for competitive gaming marathons.',
        price: 119.99,
        countInStock: 15,
        rating: 4.8,
        numReviews: 24,
        tags: ['wireless', 'audio', 'gaming', 'headphones', 'bass', 'rgb', 'premium'],
      },
      {
        user: adminUser,
        name: 'QuietComfort Pro Headphones',
        imageUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&auto=format&fit=crop&q=60',
        brand: 'ZenSound',
        category: 'Audio',
        description: 'Escape distraction with industry-leading Active Noise Cancellation. Offers up to 40 hours of crystal-clear playback, premium leather padding, high-fidelity wireless Bluetooth streaming, and voice assistant integration.',
        price: 299.99,
        countInStock: 8,
        rating: 4.9,
        numReviews: 42,
        tags: ['wireless', 'audio', 'travel', 'noise-cancelling', 'office', 'premium', 'bass'],
      },
      {
        user: adminUser,
        name: 'FitPulse Smartwatch v4',
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
        brand: 'VigorActive',
        category: 'Wearables',
        description: 'Track your health milestones. Integrated GPS, optical heart-rate monitors, sleep quality analyzers, swim-proof design, and an AMOLED screen displaying instant phone notifications.',
        price: 189.99,
        countInStock: 25,
        rating: 4.5,
        numReviews: 19,
        tags: ['smartwatch', 'fitness', 'gps', 'health', 'waterproof', 'wearable', 'smart'],
      },
      {
        user: adminUser,
        name: 'Classic Chronograph Quartz Watch',
        imageUrl: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&auto=format&fit=crop&q=60',
        brand: 'Aethelgard',
        category: 'Wearables',
        description: 'Sophisticated analog design blending timeless luxury and Japanese quartz accuracy. Hand-crafted genuine leather straps, premium stainless steel casing, and water-resistance up to 50m.',
        price: 139.99,
        countInStock: 5,
        rating: 4.2,
        numReviews: 11,
        tags: ['classic', 'luxury', 'watch', 'leather', 'minimalist', 'wearable'],
      },
      {
        user: adminUser,
        name: 'Tactile Mechanical Keyboard',
        imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60',
        brand: 'KeySmith',
        category: 'Accessories',
        description: 'Anodized aluminum frame keyboard loaded with hot-swappable tactile brown mechanical switches, custom pre-lubed stabilizers, double-shot PBT keycaps, and customizable white backlight profiles.',
        price: 129.99,
        countInStock: 12,
        rating: 4.7,
        numReviews: 31,
        tags: ['keyboard', 'mechanical', 'typing', 'ergonomic', 'office', 'gaming'],
      },
      {
        user: adminUser,
        name: 'Glide Wireless Ergonomic Mouse',
        imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&auto=format&fit=crop&q=60',
        brand: 'KeySmith',
        category: 'Accessories',
        description: 'Ergonomic contours engineered to fit naturally in your hand. Houses a 26k DPI optical sensor, custom assignable macro buttons, dual-mode 2.4GHz / Bluetooth, and 120-hour rechargeable battery life.',
        price: 74.99,
        countInStock: 20,
        rating: 4.6,
        numReviews: 18,
        tags: ['mouse', 'wireless', 'gaming', 'ergonomic', 'rgb', 'typing'],
      },
      {
        user: adminUser,
        name: 'Ultra-Slim 27" 4K Monitor',
        imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=60',
        brand: 'PrismTech',
        category: 'Office',
        description: 'Stunning 4K resolution visual panel featuring 99% sRGB color gamut accuracy, bezel-less margins, USB-C single cable power delivery, and eye-care low blue-light filters ideal for designers.',
        price: 349.99,
        countInStock: 7,
        rating: 4.7,
        numReviews: 15,
        tags: ['display', 'screen', 'monitor', '4k', 'office', 'design', 'premium'],
      },
      {
        user: adminUser,
        name: 'Compact Travel Power Bank',
        imageUrl: 'https://images.unsplash.com/photo-1609592424109-dd9892f1b17c?w=500&auto=format&fit=crop&q=60',
        brand: 'Energetix',
        category: 'Accessories',
        description: 'Ultra-high 20000mAh capacity cell designed to fit your pocket. Dual output ports delivering 30W Power Delivery to charge standard laptops, tablets, and phones quickly on-the-go.',
        price: 45.99,
        countInStock: 30,
        rating: 4.4,
        numReviews: 29,
        tags: ['charger', 'battery', 'travel', 'portable', 'usb-c', 'office'],
      },
      {
        user: adminUser,
        name: 'Aura Home Smart Speaker',
        imageUrl: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=500&auto=format&fit=crop&q=60',
        brand: 'ZenSound',
        category: 'Audio',
        description: 'Fill the room with deep, warm acoustic performance. Supports integrated Wi-Fi voice assistance, Spotify connect, multi-room sync, and Bluetooth pairing in a beautiful fabric finish.',
        price: 89.99,
        countInStock: 14,
        rating: 4.6,
        numReviews: 22,
        tags: ['audio', 'speaker', 'smart', 'bluetooth', 'home', 'wireless'],
      },
      {
        user: adminUser,
        name: 'Alum Stand for Laptops',
        imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=60',
        brand: 'ErgoForm',
        category: 'Office',
        description: 'Single piece premium sandblasted aluminum stand raising laptops 6 inches. Ergonomically positions screens at eye level to ease neck strain, with slip-free silicone grips.',
        price: 34.99,
        countInStock: 40,
        rating: 4.3,
        numReviews: 14,
        tags: ['stand', 'metal', 'ergonomic', 'laptop', 'desk', 'office'],
      },
    ];

    await Product.insertMany(sampleProducts);

    console.log('Seed successful! Standard accounts generated:');
    console.log('Admin account: admin@example.com (password: password123)');
    console.log('User account: user@example.com (password: password123)');

    process.exit(0);
  } catch (error) {
    console.error(`Seeder Error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
