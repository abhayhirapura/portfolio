import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { getPublicContent } from '../services/content.js';
import { aiConfigured, askPortfolio } from '../services/ai.js';

async function main() {
  if (!aiConfigured()) {
    console.error('Gemini is not configured. Set GEMINI_API_KEY in server/.env.');
    process.exit(1);
  }

  const connected = await connectDatabase();
  if (!connected) {
    console.error('Database connection failed.');
    process.exit(1);
  }

  try {
    const content = await getPublicContent();
    const answer = await askPortfolio('State Abhay’s full name exactly as shown in the portfolio.', content);
    const expected = 'Abhay Pratap Singh Rajawat';
    console.log(`AI check passed. Answer length: ${answer.length}.`);
    console.log(`Grounded name match: ${answer.includes(expected)}`);
    if (!answer.includes(expected)) process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

main().catch((error) => {
  console.error(`AI check failed: ${error.message}`);
  process.exit(1);
});
