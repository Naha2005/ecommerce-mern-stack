import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import User from './User.js';
import Product from './Product.js';
import Order from './Order.js';

// Setup file paths for the mock database fallback
const MOCK_DB_DIR = path.resolve('data');
const MOCK_DB_FILE = path.join(MOCK_DB_DIR, 'db.json');

// Helper to check if Mongoose is connected
const isConnected = () => {
  return !global.useMockDb;
};

// Initial Mock data setup
const getInitialMockData = () => {
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync('password123', salt);

  const mockUsers = [
    {
      _id: 'user_admin_1111111111111111',
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      isAdmin: true,
      recentlyViewed: [],
      segment: 'Premium Tech Adopter',
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'user_john_2222222222222222',
      name: 'John Doe',
      email: 'user@example.com',
      password: hashedPassword,
      isAdmin: false,
      recentlyViewed: [],
      segment: 'General Explorer',
      createdAt: new Date().toISOString(),
    },
  ];

  const mockProducts = [
    {
      _id: 'product_headphones_000001',
      user: 'user_admin_1111111111111111',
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
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'product_headphones_000002',
      user: 'user_admin_1111111111111111',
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
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'product_smartwatch_000003',
      user: 'user_admin_1111111111111111',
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
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'product_watch_000004',
      user: 'user_admin_1111111111111111',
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
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'product_keyboard_000005',
      user: 'user_admin_1111111111111111',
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
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'product_mouse_000006',
      user: 'user_admin_1111111111111111',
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
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'product_monitor_000007',
      user: 'user_admin_1111111111111111',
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
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'product_powerbank_000008',
      user: 'user_admin_1111111111111111',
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
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'product_speaker_000009',
      user: 'user_admin_1111111111111111',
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
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'product_stand_000010',
      user: 'user_admin_1111111111111111',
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
      reviews: [],
      createdAt: new Date().toISOString(),
    },
  ];

  return {
    users: mockUsers,
    products: mockProducts,
    orders: [],
  };
};

// Read database from file (sync for simplicity)
const readMockDb = () => {
  if (!fs.existsSync(MOCK_DB_DIR)) {
    fs.mkdirSync(MOCK_DB_DIR);
  }
  if (!fs.existsSync(MOCK_DB_FILE)) {
    const data = getInitialMockData();
    fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(data, null, 2));
    return data;
  }
  try {
    const content = fs.readFileSync(MOCK_DB_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Failed to read mock db file, resetting', error);
    const data = getInitialMockData();
    fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(data, null, 2));
    return data;
  }
};

// Write database to file (sync for simplicity)
const writeMockDb = (data) => {
  try {
    if (!fs.existsSync(MOCK_DB_DIR)) {
      fs.mkdirSync(MOCK_DB_DIR);
    }
    fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Failed to write mock db file', error);
  }
};

export const dbManager = {
  // USER METHODS
  findUserByEmail: async (email) => {
    if (isConnected()) {
      return await User.findOne({ email });
    }
    const db = readMockDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return null;
    // Add matchPassword compatibility mock
    return {
      ...user,
      matchPassword: async (enteredPassword) => bcrypt.compareSync(enteredPassword, user.password),
    };
  },

  findUserById: async (id) => {
    if (isConnected()) {
      return await User.findById(id);
    }
    const db = readMockDb();
    const user = db.users.find(u => u._id === id);
    return user || null;
  },

  createUser: async ({ name, email, password }) => {
    if (isConnected()) {
      return await User.create({ name, email, password, segment: 'General Explorer' });
    }
    const db = readMockDb();
    const userExists = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (userExists) {
      throw new Error('User already exists');
    }
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);
    const newUser = {
      _id: `user_${Math.random().toString(36).substring(7)}`,
      name,
      email,
      password: hashedPassword,
      isAdmin: false,
      recentlyViewed: [],
      segment: 'General Explorer',
      // NEW CODE START
      wishlist: [],
      cartItems: [],
      // NEW CODE END
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    writeMockDb(db);
    return newUser;
  },

  saveUserRecentlyViewed: async (userId, productId) => {
    if (isConnected()) {
      const user = await User.findById(userId);
      if (user) {
        user.recentlyViewed = user.recentlyViewed.filter(id => id.toString() !== productId);
        user.recentlyViewed.unshift(productId);
        if (user.recentlyViewed.length > 10) user.recentlyViewed.pop();
        await user.save();
      }
      return;
    }
    const db = readMockDb();
    const userIdx = db.users.findIndex(u => u._id === userId);
    if (userIdx !== -1) {
      let history = db.users[userIdx].recentlyViewed || [];
      history = history.filter(id => id !== productId);
      history.unshift(productId);
      if (history.length > 10) history.pop();
      db.users[userIdx].recentlyViewed = history;
      writeMockDb(db);
    }
  },

  // NEW CODE START
  getUserWishlist: async (userId) => {
    if (isConnected()) {
      const user = await User.findById(userId).populate('wishlist');
      return user ? user.wishlist : [];
    }
    const db = readMockDb();
    const user = db.users.find(u => u._id === userId);
    if (!user) return [];
    const wishlistIds = user.wishlist || [];
    return db.products.filter(p => wishlistIds.includes(p._id));
  },

  addToWishlist: async (userId, productId) => {
    if (isConnected()) {
      const user = await User.findById(userId);
      if (user) {
        if (!user.wishlist.includes(productId)) {
          user.wishlist.push(productId);
          await user.save();
        }
      }
      return;
    }
    const db = readMockDb();
    const userIdx = db.users.findIndex(u => u._id === userId);
    if (userIdx !== -1) {
      const wishlist = db.users[userIdx].wishlist || [];
      if (!wishlist.includes(productId)) {
        wishlist.push(productId);
        db.users[userIdx].wishlist = wishlist;
        writeMockDb(db);
      }
    }
  },

  removeFromWishlist: async (userId, productId) => {
    if (isConnected()) {
      const user = await User.findById(userId);
      if (user) {
        user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
        await user.save();
      }
      return;
    }
    const db = readMockDb();
    const userIdx = db.users.findIndex(u => u._id === userId);
    if (userIdx !== -1) {
      let wishlist = db.users[userIdx].wishlist || [];
      wishlist = wishlist.filter(id => id !== productId);
      db.users[userIdx].wishlist = wishlist;
      writeMockDb(db);
    }
  },

  saveUserCart: async (userId, cartItems) => {
    if (isConnected()) {
      const user = await User.findById(userId);
      if (user) {
        user.cartItems = cartItems;
        await user.save();
      }
      return;
    }
    const db = readMockDb();
    const userIdx = db.users.findIndex(u => u._id === userId);
    if (userIdx !== -1) {
      db.users[userIdx].cartItems = cartItems;
      writeMockDb(db);
    }
  },

  getUserCart: async (userId) => {
    if (isConnected()) {
      const user = await User.findById(userId).populate('cartItems.product');
      return user ? user.cartItems : [];
    }
    const db = readMockDb();
    const user = db.users.find(u => u._id === userId);
    return user ? (user.cartItems || []) : [];
  },
  // NEW CODE END

  // PRODUCT METHODS
  findProducts: async (filters = {}) => {
    if (isConnected()) {
      // filters has already been parsed in route, but we need to resolve it
      return await Product.find(filters).sort({ createdAt: -1 });
    }
    const db = readMockDb();
    let result = [...db.products];

    // Simple emulation of search keyword
    if (filters.$or) {
      const searchTerms = filters.$or;
      // Extract the regex query if present
      const regexMatch = searchTerms.find(term => term.name && term.name.$regex);
      if (regexMatch) {
        const query = regexMatch.name.$regex.toLowerCase();
        result = result.filter(
          p =>
            p.name.toLowerCase().includes(query) ||
            p.description.toLowerCase().includes(query) ||
            p.tags.some(t => t.toLowerCase().includes(query))
        );
      }
    }

    if (filters.category) {
      result = result.filter(p => p.category.toLowerCase() === filters.category.toLowerCase());
    }

    if (filters.tags) {
      result = result.filter(p => p.tags.some(t => t.toLowerCase() === filters.tags.toLowerCase()));
    }

    if (filters.price) {
      const gte = filters.price.$gte || 0;
      const lte = filters.price.$lte || Infinity;
      result = result.filter(p => p.price >= gte && p.price <= lte);
    }

    // Sort by date desc
    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  findProductById: async (id) => {
    if (isConnected()) {
      return await Product.findById(id);
    }
    const db = readMockDb();
    const product = db.products.find(p => p._id === id);
    return product || null;
  },

  createProduct: async (productData) => {
    if (isConnected()) {
      const product = new Product({
        ...productData,
        viewsCount: 0,
        salesCount: 0,
        recentViews: []
      });
      return await product.save();
    }
    const db = readMockDb();
    const newProduct = {
      _id: `product_${Math.random().toString(36).substring(7)}`,
      reviews: [],
      rating: 0,
      numReviews: 0,
      viewsCount: 0,
      salesCount: 0,
      recentViews: [],
      createdAt: new Date().toISOString(),
      ...productData,
    };
    db.products.push(newProduct);
    writeMockDb(db);
    return newProduct;
  },

  updateProduct: async (id, updatedFields) => {
    if (isConnected()) {
      return await Product.findByIdAndUpdate(id, updatedFields, { new: true });
    }
    const db = readMockDb();
    const idx = db.products.findIndex(p => p._id === id);
    if (idx !== -1) {
      db.products[idx] = {
        ...db.products[idx],
        ...updatedFields,
        _id: id, // lock id
      };
      writeMockDb(db);
      return db.products[idx];
    }
    return null;
  },

  deleteProduct: async (id) => {
    if (isConnected()) {
      return await Product.deleteOne({ _id: id });
    }
    const db = readMockDb();
    const originalLength = db.products.length;
    db.products = db.products.filter(p => p._id !== id);
    writeMockDb(db);
    return { deletedCount: originalLength - db.products.length };
  },

  addProductReview: async (productId, reviewData) => {
    if (isConnected()) {
      const product = await Product.findById(productId);
      if (product) {
        const alreadyReviewed = product.reviews.find(
          (r) => r.user.toString() === reviewData.user.toString()
        );
        if (alreadyReviewed) {
          throw new Error('Product already reviewed');
        }
        product.reviews.push(reviewData);
        product.numReviews = product.reviews.length;
        product.rating =
          product.reviews.reduce((acc, item) => item.rating + acc, 0) /
          product.reviews.length;
        return await product.save();
      }
      return null;
    }
    const db = readMockDb();
    const idx = db.products.findIndex(p => p._id === productId);
    if (idx !== -1) {
      const product = db.products[idx];
      product.reviews = product.reviews || [];
      const alreadyReviewed = product.reviews.find(r => r.user === reviewData.user);
      if (alreadyReviewed) {
        throw new Error('Product already reviewed');
      }
      
      const newReview = {
        _id: `review_${Math.random().toString(36).substring(7)}`,
        createdAt: new Date().toISOString(),
        sentiment: reviewData.sentiment || 'neutral',
        sentimentScore: reviewData.sentimentScore || 0,
        ...reviewData,
      };

      product.reviews.push(newReview);
      product.numReviews = product.reviews.length;
      product.rating = parseFloat(
        (product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length).toFixed(1)
      );
      
      db.products[idx] = product;
      writeMockDb(db);
      return product;
    }
    return null;
  },

  // ORDER METHODS
  createOrder: async (orderData) => {
    if (isConnected()) {
      // Validate and decrement stock
      for (const item of orderData.orderItems) {
        const p = await Product.findById(item.product);
        if (!p || p.countInStock < item.qty) {
          throw new Error(`Insufficient stock for ${item.name}`);
        }
      }
      for (const item of orderData.orderItems) {
        await Product.findByIdAndUpdate(item.product, { 
          $inc: { countInStock: -item.qty, salesCount: item.qty } 
        });
      }
      const order = new Order(orderData);
      return await order.save();
    }
    
    const db = readMockDb();
    // Validate stock
    for (const item of orderData.orderItems) {
      const p = db.products.find(prod => prod._id === item.product);
      if (!p || p.countInStock < item.qty) {
        throw new Error(`Insufficient stock for ${item.name}`);
      }
    }

    // Decrement stock & increment salesCount
    orderData.orderItems.forEach(item => {
      const pIdx = db.products.findIndex(prod => prod._id === item.product);
      if (pIdx !== -1) {
        db.products[pIdx].countInStock -= item.qty;
        db.products[pIdx].salesCount = (db.products[pIdx].salesCount || 0) + item.qty;
      }
    });

    const newOrder = {
      _id: `order_${Math.random().toString(36).substring(7)}`,
      isPaid: false,
      isDelivered: false,
      createdAt: new Date().toISOString(),
      ...orderData,
    };
    db.orders.push(newOrder);
    writeMockDb(db);
    return newOrder;
  },

  findOrdersByUserId: async (userId) => {
    if (isConnected()) {
      return await Order.find({ user: userId }).sort({ createdAt: -1 });
    }
    const db = readMockDb();
    return db.orders
      .filter(o => o.user === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  findOrderById: async (id) => {
    if (isConnected()) {
      return await Order.findById(id).populate('user', 'name email');
    }
    const db = readMockDb();
    const order = db.orders.find(o => o._id === id);
    if (!order) return null;
    
    // Emulate populating the user details
    const user = db.users.find(u => u._id === order.user);
    return {
      ...order,
      user: user ? { _id: user._id, name: user.name, email: user.email } : { _id: order.user },
    };
  },

  updateOrderToPaid: async (id, paymentResult) => {
    if (isConnected()) {
      const order = await Order.findById(id);
      if (order) {
        order.isPaid = true;
        order.paidAt = Date.now();
        order.paymentResult = paymentResult;
        return await order.save();
      }
      return null;
    }
    const db = readMockDb();
    const idx = db.orders.findIndex(o => o._id === id);
    if (idx !== -1) {
      db.orders[idx].isPaid = true;
      db.orders[idx].paidAt = new Date().toISOString();
      db.orders[idx].paymentResult = paymentResult;
      writeMockDb(db);
      return db.orders[idx];
    }
    return null;
  },

  updateOrderToDelivered: async (id) => {
    if (isConnected()) {
      const order = await Order.findById(id);
      if (order) {
        order.isDelivered = true;
        order.deliveredAt = Date.now();
        return await order.save();
      }
      return null;
    }
    const db = readMockDb();
    const idx = db.orders.findIndex(o => o._id === id);
    if (idx !== -1) {
      db.orders[idx].isDelivered = true;
      db.orders[idx].deliveredAt = new Date().toISOString();
      writeMockDb(db);
      return db.orders[idx];
    }
    return null;
  },

  findAllOrders: async () => {
    if (isConnected()) {
      return await Order.find({}).populate('user', 'id name').sort({ createdAt: -1 });
    }
    const db = readMockDb();
    return db.orders
      .map(o => {
        const user = db.users.find(u => u._id === o.user);
        return {
          ...o,
          user: user ? { _id: user._id, name: user.name } : { _id: o.user },
        };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  // NEW CODE START
  findAllUsers: async () => {
    if (isConnected()) {
      return await User.find({}).select('-password');
    }
    const db = readMockDb();
    return db.users.map(u => {
      const { password, ...userWithoutPassword } = u;
      return userWithoutPassword;
    });
  },

  updateUserSegment: async (userId, segment) => {
    if (isConnected()) {
      await User.findByIdAndUpdate(userId, { segment });
      return;
    }
    const db = readMockDb();
    const idx = db.users.findIndex(u => u._id === userId);
    if (idx !== -1) {
      db.users[idx].segment = segment;
      writeMockDb(db);
    }
  },

  incrementProductViews: async (productId) => {
    if (isConnected()) {
      await Product.findByIdAndUpdate(productId, { 
        $inc: { viewsCount: 1 },
        $push: { recentViews: new Date() }
      });
      return;
    }
    const db = readMockDb();
    const idx = db.products.findIndex(p => p._id === productId);
    if (idx !== -1) {
      db.products[idx].viewsCount = (db.products[idx].viewsCount || 0) + 1;
      db.products[idx].recentViews = db.products[idx].recentViews || [];
      db.products[idx].recentViews.push(new Date().toISOString());
      writeMockDb(db);
    }
  }
  // NEW CODE END
};
