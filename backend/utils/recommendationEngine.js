import { dbManager } from '../models/dbManager.js';

/**
 * Calculates Jaccard Similarity between two sets (arrays) of strings.
 * J(A, B) = |A ∩ B| / |A ∪ B|
 */
const calculateJaccardSimilarity = (arr1, arr2) => {
  if (!arr1.length || !arr2.length) return 0;
  const set1 = new Set(arr1.map(t => t.toLowerCase()));
  const set2 = new Set(arr2.map(t => t.toLowerCase()));
  
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  
  return intersection.size / union.size;
};

/**
 * Calculates a closeness factor for prices: 1 - (|price1 - price2| / max(price1, price2))
 */
const calculatePriceSimilarity = (price1, price2) => {
  const maxPrice = Math.max(price1, price2);
  if (maxPrice === 0) return 1;
  return 1 - (Math.abs(price1 - price2) / maxPrice);
};

/**
 * Returns products that are highly similar to a target product.
 * Formula: 40% Tag Jaccard Similarity + 30% Category Match + 15% Brand Match + 15% Price Similarity
 */
export const getSimilarProducts = async (productId, limit = 5) => {
  try {
    const targetProduct = await dbManager.findProductById(productId);
    if (!targetProduct) return [];

    // Get all products
    const allProducts = await dbManager.findProducts({});
    // Exclude the target product
    const otherProducts = allProducts.filter(p => p._id.toString() !== productId.toString());

    const scoredProducts = otherProducts.map(product => {
      const tagSimilarity = calculateJaccardSimilarity(targetProduct.tags, product.tags);
      const categoryMatch = targetProduct.category.toLowerCase() === product.category.toLowerCase() ? 1 : 0;
      const brandMatch = targetProduct.brand.toLowerCase() === product.brand.toLowerCase() ? 1 : 0;
      const priceSimilarity = calculatePriceSimilarity(targetProduct.price, product.price);

      const score = (tagSimilarity * 0.4) + (categoryMatch * 0.3) + (brandMatch * 0.15) + (priceSimilarity * 0.15);

      return { product, score };
    });

    return scoredProducts
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.product);
  } catch (error) {
    console.error('Error fetching similar products:', error);
    return [];
  }
};

/**
 * Generates personalized recommendations for a user based on:
 * 1. Recently viewed products (higher weight)
 * 2. Past orders (medium-high weight)
 * 3. Overall product popularity/rating (fallback and baseline stabilizer)
 */
export const getPersonalizedRecommendations = async (user, limit = 6) => {
  try {
    const recentlyViewedIds = user.recentlyViewed || [];
    
    // Get past orders for this user
    const orders = await dbManager.findOrdersByUserId(user._id.toString());
    const orderedProductIds = [];
    orders.forEach(order => {
      order.orderItems.forEach(item => {
        orderedProductIds.push(item.product.toString());
      });
    });

    // Load full details for all products
    const allProducts = await dbManager.findProducts({});

    // Filter out recently viewed and purchased products
    const viewedProducts = allProducts.filter(p => recentlyViewedIds.map(id => id.toString()).includes(p._id.toString()));
    const purchasedProducts = allProducts.filter(p => orderedProductIds.includes(p._id.toString()));

    // If the user has zero interactions, return top-rated/popular products as standard fallback
    if (viewedProducts.length === 0 && purchasedProducts.length === 0) {
      return [...allProducts]
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, limit);
    }

    // 2. Build User Interest Profile
    const categoryWeights = {};
    const tagWeights = {};

    const analyzeProduct = (product, weightFactor) => {
      const cat = product.category.toLowerCase();
      categoryWeights[cat] = (categoryWeights[cat] || 0) + weightFactor;

      product.tags.forEach(tag => {
        const t = tag.toLowerCase();
        tagWeights[t] = (tagWeights[t] || 0) + weightFactor;
      });
    };

    viewedProducts.forEach(p => analyzeProduct(p, 1.0));
    purchasedProducts.forEach(p => analyzeProduct(p, 3.0));

    // 3. Score all products against the User Interest Profile
    const scoredProducts = allProducts.map(product => {
      // Skip products they already bought to recommend new discoveries
      const isAlreadyPurchased = orderedProductIds.includes(product._id.toString());
      if (isAlreadyPurchased) return { product, score: -1 };

      let interestScore = 0;

      // Add score based on category affinity
      const cat = product.category.toLowerCase();
      if (categoryWeights[cat]) {
        interestScore += categoryWeights[cat] * 2.0;
      }

      // Add score based on tag overlap
      product.tags.forEach(tag => {
        const t = tag.toLowerCase();
        if (tagWeights[t]) {
          interestScore += tagWeights[t] * 1.5;
        }
      });

      // Factor in rating (high-quality stabilizer)
      const ratingStabilizer = (product.rating || 0) * 0.5;

      const totalScore = interestScore + ratingStabilizer;

      return { product, score: totalScore };
    });

    return scoredProducts
      .filter(item => item.score >= 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.product);

  } catch (error) {
    console.error('Error generating personalized recommendations:', error);
    // Secure fallback: top rated products
    const allProducts = await dbManager.findProducts({});
    return [...allProducts].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, limit);
  }
};
