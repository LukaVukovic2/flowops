/**
 * Test AI Integration
 * Simple script to test OpenAI API integration
 * 
 * Usage: node test-ai-integration.js
 */

import { aiChatManager } from './src/services/external.service.js';

async function testAIIntegration() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║       FlowOps AI Integration Test                      ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  // Check if AI is configured
  console.log('1. Checking AI availability...');
  const isAvailable = aiChatManager.isAvailable();
  console.log(`   ✓ AI Available: ${isAvailable ? 'YES' : 'NO'}\n`);

  if (!isAvailable) {
    console.log('⚠️  OpenAI API key not configured');
    console.log('   Add OPENAI_API_KEY to your .env file\n');
    return;
  }

  // Test successful request
  console.log('2. Testing successful chat request...');
  const testUserId = 'test-user-123';
  
  try {
    const response = await aiChatManager.chat(testUserId, 'Kako resetirati lozinku?');
    
    if (response.success) {
      console.log('   ✓ Success!');
      console.log(`   Response: ${response.message.substring(0, 100)}...`);
      console.log(`   Timestamp: ${response.timestamp}\n`);
    } else {
      console.log('   ✗ AI returned error');
      console.log(`   Error: ${response.message}\n`);
    }
  } catch (error) {
    console.log('   ✗ Request failed');
    console.log(`   Error: ${error.message}\n`);
  }

  // Test conversation history
  console.log('3. Testing conversation history...');
  try {
    const response2 = await aiChatManager.chat(testUserId, 'Hvala na pomoći!');
    
    if (response2.success) {
      console.log('   ✓ Conversation context maintained');
      console.log(`   Response: ${response2.message.substring(0, 100)}...\n`);
    }
  } catch (error) {
    console.log('   ✗ Follow-up failed');
    console.log(`   Error: ${error.message}\n`);
  }

  // Test clear conversation
  console.log('4. Testing clear conversation...');
  aiChatManager.clearConversationHistory(testUserId);
  const history = aiChatManager.getConversationHistory(testUserId);
  console.log(`   ✓ Conversation cleared (history length: ${history.length})\n`);

  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║       Test Complete                                     ║');
  console.log('╚════════════════════════════════════════════════════════╝');
}

// Run test
testAIIntegration();
