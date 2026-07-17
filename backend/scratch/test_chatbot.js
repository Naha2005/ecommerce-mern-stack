import { dbManager } from '../models/dbManager.js';
import { rankSmartSearch } from '../utils/analyticsEngine.js';

// Lock Mock Mode for Standalone Script Execution
global.useMockDb = true;

// We mimic the route logic locally to verify correct parsed intent responses
const simulateChatQuery = async (message, mockUser = null) => {
  const query = message.toLowerCase().trim();
  let reply = '';
  let products = null;

  if (query === 'hi' || query === 'hello' || query === 'hey') {
    const name = mockUser ? `, ${mockUser.name}` : '';
    reply = `Hello${name}! I am your AI Shopping Assistant. How can I help you?`;
  } 
  else if (query.includes('order') || query.includes('status')) {
    if (!mockUser) {
      reply = 'You must be signed in to check order status.';
    } else {
      reply = `Showing order status for ${mockUser.name}...`;
    }
  } 
  else if (query.includes('recommend')) {
    reply = `Showing recommendations for ${mockUser ? mockUser.name : 'guest'}...`;
  }
  else {
    let cleanQuery = query.replace('show', '').replace('find', '').trim();
    const allProducts = await dbManager.findProducts({});
    const matches = rankSmartSearch(allProducts, cleanQuery);
    if (matches.length > 0) {
      products = matches.slice(0, 2);
      reply = `Found matches for "${cleanQuery}":`;
    } else {
      reply = `No matches found for "${cleanQuery}".`;
    }
  }

  return { reply, products };
};

const runChatbotTests = async () => {
  console.log('\n--- AI Chatbot Conversational Intent Verification ---');
  
  const testUsers = {
    john: { name: 'John Doe', _id: 'user_john' },
    guest: null
  };

  const queries = [
    { text: 'hello', user: testUsers.john },
    { text: 'track my order', user: testUsers.guest },
    { text: 'show gaming headset', user: testUsers.john },
    { text: 'recommend peripherals', user: testUsers.john }
  ];

  for (let i = 0; i < queries.length; i++) {
    const q = queries[i];
    const result = await simulateChatQuery(q.text, q.user);
    console.log(`Test #${i + 1}: Query: "${q.text}" | User: ${q.user ? q.user.name : 'Guest'}`);
    console.log(`  Reply: ${result.reply}`);
    if (result.products) {
      console.log(`  Attached Products (${result.products.length}):`);
      result.products.forEach(p => console.log(`    - ${p.name} ($${p.price})`));
    }
    console.log('----------------------------------------------------');
  }

  console.log('Chatbot tests execution completed.\n');
};

runChatbotTests();
