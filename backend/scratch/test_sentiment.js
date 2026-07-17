import { analyzeSentiment } from '../utils/analyticsEngine.js';

const runSentimentTests = () => {
  console.log('\n--- AI Sentiment Analysis Local Verification ---');

  const testCases = [
    { text: 'This wireless mouse is amazing! Super responsive and comfortable to use.', expected: 'positive' },
    { text: 'Terrible latency. The keyboard keeps disconnecting and feels cheap.', expected: 'negative' },
    { text: 'It is a decent keyboard. Nothing special, but it works for office typing.', expected: 'neutral' },
    { text: 'I love these headphones, but the cable is a bit short. Overall great purchase.', expected: 'positive' },
    { text: 'Worst product I have bought this year. Broken out of the box. Returning immediately!', expected: 'negative' }
  ];

  testCases.forEach((tc, idx) => {
    const result = analyzeSentiment(tc.text);
    const success = result.sentiment === tc.expected ? '✅ PASS' : '❌ FAIL';
    console.log(`Test #${idx + 1}: ${success}`);
    console.log(`  Text: "${tc.text}"`);
    console.log(`  Result: ${result.sentiment.toUpperCase()} (Score: ${result.score})`);
    console.log('----------------------------------------------------');
  });

  console.log('Sentiment tests execution completed.\n');
};

runSentimentTests();
