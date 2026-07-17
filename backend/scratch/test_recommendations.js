import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import { dbManager } from '../models/dbManager.js';
import { getSimilarProducts, getPersonalizedRecommendations } from '../utils/recommendationEngine.js';

dotenv.config();

const runTest = async () => {
  try {
    await connectDB();

    console.log('\n--- 1. Testing Similar Products Recommendation ---');
    const products = await dbManager.findProducts({});
    const watch = products.find(p => p.name.toLowerCase().includes('smartwatch'));
    
    if (watch) {
      console.log(`Target Product: ${watch.name} | Category: ${watch.category} | Tags: [${watch.tags.join(', ')}]`);
      const similar = await getSimilarProducts(watch._id.toString(), 3);
      console.log('Similar recommendations results:');
      similar.forEach((p, index) => {
        console.log(`  ${index + 1}. ${p.name} ($${p.price}) | Category: ${p.category} | Tags: [${p.tags.join(', ')}]`);
      });
    } else {
      console.log('Smartwatch not found in database.');
    }

    console.log('\n--- 2. Testing Personalized Recommendations ---');
    const testUser = await dbManager.findUserByEmail('user@example.com');
    if (testUser) {
      // Find some audio products to simulate viewing history
      const allProds = await dbManager.findProducts({});
      const audioProducts = allProds.filter(p => p.category.toLowerCase() === 'audio').slice(0, 2);
      
      if (audioProducts.length > 0) {
        // Record views in dbManager
        for (const p of audioProducts) {
          await dbManager.saveUserRecentlyViewed(testUser._id.toString(), p._id.toString());
        }
        
        // Reload user to get updated viewing history
        const updatedUser = await dbManager.findUserById(testUser._id.toString());
        console.log(`Simulated viewing history for user ${updatedUser.name}:`);
        audioProducts.forEach(p => console.log(`  Viewed: ${p.name} (Tags: [${p.tags.join(', ')}])`));
        
        // Fetch recommendations
        const recs = await getPersonalizedRecommendations(updatedUser, 4);
        console.log('\nPersonalized recommendations for user:');
        recs.forEach((p, index) => {
          console.log(`  ${index + 1}. ${p.name} ($${p.price}) | Category: ${p.category} | Tags: [${p.tags.join(', ')}]`);
        });
      } else {
        console.log('Audio products not found.');
      }
    } else {
      console.log('Test user not found in database.');
    }

    mongoose.disconnect();
    console.log('\nTest completed successfully. Mongoose disconnected.');
  } catch (error) {
    console.error('Test script error:', error);
    process.exit(1);
  }
};

runTest();
