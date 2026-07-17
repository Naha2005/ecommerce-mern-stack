/**
 * AI Analytics & NLP Engine
 * Pure JS rule-based calculations to run offline with zero dependencies.
 */

// Lexicon for review sentiment analysis
const POSITIVE_LEXICON = new Set([
  'great', 'excellent', 'amazing', 'cool', 'premium', 'love', 'best', 'perfect', 
  'beautiful', 'fast', 'sleek', 'nice', 'good', 'comfortable', 'solid', 'fantastic', 
  'outstanding', 'superb', 'awesome', 'clean', 'wow', 'happy', 'impressed', 'satisfied',
  'high-quality', 'high quality', 'recommend', 'delighted', 'gem'
]);

const NEGATIVE_LEXICON = new Set([
  'bad', 'worst', 'hate', 'terrible', 'poor', 'broken', 'return', 'cheap', 
  'waste', 'slow', 'disappoint', 'disappointed', 'plastic', 'fail', 'failing', 
  'garbage', 'trash', 'useless', 'lag', 'latency', 'refund', 'regret', 'defective',
  'scratch', 'scratched', 'noisy', 'expensive', 'overpriced', 'annoying'
]);

/**
 * Evaluates the sentiment of a text string.
 * Returns score (-1 to 1) and label ('positive', 'negative', 'neutral')
 */
export const analyzeSentiment = (text) => {
  if (!text || typeof text !== 'string') {
    return { sentiment: 'neutral', score: 0 };
  }

  const cleanText = text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
    .replace(/\s{2,}/g, " ");

  const words = cleanText.split(' ');
  let positiveCount = 0;
  let negativeCount = 0;

  words.forEach(word => {
    if (POSITIVE_LEXICON.has(word)) positiveCount++;
    if (NEGATIVE_LEXICON.has(word)) negativeCount++;
  });

  // Calculate sentiment valence score
  // Range is -1 to +1
  const total = positiveCount + negativeCount;
  if (total === 0) {
    return { sentiment: 'neutral', score: 0 };
  }

  const score = (positiveCount - negativeCount) / total;

  let sentiment = 'neutral';
  if (score > 0.15) {
    sentiment = 'positive';
  } else if (score < -0.15) {
    sentiment = 'negative';
  }

  return {
    sentiment,
    score: parseFloat(score.toFixed(2)),
  };
};

/**
 * Categorizes a user into a customer segment based on purchase and browsing history
 */
export const segmentCustomer = (user, orders = [], products = []) => {
  const viewedProductIds = user.recentlyViewed || [];
  
  // Calculate total and average spending
  const paidOrders = orders.filter(o => o.isPaid);
  const totalSpent = paidOrders.reduce((acc, o) => acc + o.totalPrice, 0);
  const totalPurchasedQty = paidOrders.reduce(
    (acc, o) => acc + o.orderItems.reduce((sum, item) => sum + item.qty, 0),
    0
  );
  
  const averageSpentPerItem = totalPurchasedQty > 0 ? (totalSpent / totalPurchasedQty) : 0;

  // Build interest category and tags metrics
  const categoryAffinities = {};
  const tagAffinities = {};

  const incrementAffinity = (product, weight) => {
    const cat = product.category.toLowerCase();
    categoryAffinities[cat] = (categoryAffinities[cat] || 0) + weight;
    
    product.tags.forEach(tag => {
      const t = tag.toLowerCase();
      tagAffinities[t] = (tagAffinities[t] || 0) + weight;
    });
  };

  // Assign weights: views = 1.0, orders = 4.0
  viewedProductIds.forEach(id => {
    const prod = products.find(p => p._id.toString() === id.toString());
    if (prod) incrementAffinity(prod, 1.0);
  });

  paidOrders.forEach(order => {
    order.orderItems.forEach(item => {
      const prod = products.find(p => p._id.toString() === item.product.toString());
      if (prod) incrementAffinity(prod, 4.0);
    });
  });

  // Calculate highest scoring category and tags
  let topCategory = '';
  let maxCatScore = 0;
  Object.keys(categoryAffinities).forEach(cat => {
    if (categoryAffinities[cat] > maxCatScore) {
      maxCatScore = categoryAffinities[cat];
      topCategory = cat;
    }
  });

  // Check tags
  const isGamer = (tagAffinities['gaming'] || 0) > 2 || (tagAffinities['rgb'] || 0) > 1;
  const isFitness = (tagAffinities['fitness'] || 0) > 2 || (tagAffinities['health'] || 0) > 2;
  const isOffice = (tagAffinities['office'] || 0) > 2 || (tagAffinities['ergonomic'] || 0) > 2;

  // Segment logic
  if (totalSpent > 350 || averageSpentPerItem > 150) {
    return 'Premium Tech Adopter';
  }
  
  if (totalPurchasedQty >= 3 && totalSpent < 150) {
    return 'Smart Value Shopper';
  }

  if (isGamer || topCategory === 'accessories' && isGamer) {
    return 'Tech Gamer';
  }

  if (isFitness || topCategory === 'wearables') {
    return 'Health & Fitness Enthusiast';
  }

  if (isOffice || topCategory === 'office') {
    return 'Productivity Professional';
  }

  return 'General Explorer';
};

/**
 * Ranks search results by query word token matches with weight scoring
 */
export const rankSmartSearch = (products, searchQuery) => {
  if (!searchQuery || typeof searchQuery !== 'string' || !searchQuery.trim()) {
    // Fallback: sort by salesCount * 3 + viewsCount (overall popularity ranking)
    return [...products].sort(
      (a, b) => ((b.salesCount || 0) * 3 + (b.viewsCount || 0)) - ((a.salesCount || 0) * 3 + (a.viewsCount || 0))
    );
  }

  const queryTokens = searchQuery
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
    .split(' ')
    .filter(Boolean);

  const scoredProducts = products.map(product => {
    let score = 0;
    
    const name = product.name.toLowerCase();
    const brand = product.brand.toLowerCase();
    const category = product.category.toLowerCase();
    const desc = product.description.toLowerCase();
    const tags = product.tags.map(t => t.toLowerCase());

    queryTokens.forEach(token => {
      // 1. Match full name keyword (highest weight)
      if (name.includes(token)) score += 12;
      // Exact word boundaries match get additional bonus
      if (new RegExp(`\\b${token}\\b`, 'i').test(name)) score += 6;

      // 2. Match brand
      if (brand.includes(token)) score += 8;

      // 3. Match tags
      if (tags.some(tag => tag.includes(token))) score += 7;

      // 4. Match category
      if (category.includes(token)) score += 6;

      // 5. Match description (lowest weight)
      if (desc.includes(token)) score += 2;
    });

    // Factor in product quality and popularity as small rank boosters
    const reviewBooster = (product.rating || 0) * 0.8;
    const viewsBooster = Math.min((product.viewsCount || 0) * 0.1, 5);
    const salesBooster = Math.min((product.salesCount || 0) * 0.4, 8);

    const totalScore = score > 0 ? (score + reviewBooster + viewsBooster + salesBooster) : 0;

    return { product, score: totalScore };
  });

  return scoredProducts
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.product);
};

/**
 * Predicts current trending products based on view count growth rates and purchase velocity
 */
export const getTrendingProducts = (products, limit = 5) => {
  const now = new Date();
  
  const scoredProducts = products.map(product => {
    // 1. Calculate recent views (within last 3 days)
    const recentViews = product.recentViews || [];
    const threeDaysAgo = new Date(now.getTime() - (3 * 24 * 60 * 60 * 1000));
    
    const recentViewCount = recentViews.filter(timestamp => {
      const viewDate = new Date(timestamp);
      return viewDate >= threeDaysAgo;
    }).length;

    // 2. Sales velocity weight (heavy weight)
    const salesWeight = (product.salesCount || 0) * 15;

    // 3. Views velocity weight
    const viewsWeight = recentViewCount * 5 + (product.viewsCount || 0) * 0.5;

    // 4. Rating stability coefficient
    const qualityWeight = (product.rating || 0) * 3;

    const trendingScore = salesWeight + viewsWeight + qualityWeight;

    return { product, score: trendingScore };
  });

  return scoredProducts
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.product);
};
