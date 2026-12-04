/**
 * Test file for the evaluate() function
 * Runs basic unit tests to verify the implementation
 */

// Load the decision-engine module
const fs = require('fs');
const vm = require('vm');

// Read and execute decision-engine.js in a context
const decisionEngineCode = fs.readFileSync('./js/decision-engine.js', 'utf8');
const context = { console };
vm.createContext(context);
vm.runInContext(decisionEngineCode, context);

// Extract the functions and constants we need
const QUESTIONS = context.QUESTIONS;
const evaluate = context.evaluate;

console.log('=== Testing evaluate() function ===\n');

// Test 1: Complete answer set should return a valid recommendation
console.log('Test 1: Complete answer set');
const completeAnswers = [0, 1, 0, 1, 0, 1, 2]; // Valid indices for all 7 questions
const result1 = evaluate(completeAnswers);
console.log('Result:', result1);
console.log('Has service:', result1 && result1.service ? '✓' : '✗');
console.log('Has description:', result1 && result1.description ? '✓' : '✗');
console.log('Has reasons:', result1 && result1.reasons && result1.reasons.length >= 2 ? '✓' : '✗');
console.log('Has scores:', result1 && result1.scores ? '✓' : '✗');
console.log('');

// Test 2: Incomplete answer set (with null) should return null
console.log('Test 2: Incomplete answer set with null');
const incompleteAnswers = [0, 1, null, 1, 0, 1, 2];
const result2 = evaluate(incompleteAnswers);
console.log('Result:', result2);
console.log('Returns null:', result2 === null ? '✓' : '✗');
console.log('');

// Test 3: Empty array should return null
console.log('Test 3: Empty array');
const emptyAnswers = [];
const result3 = evaluate(emptyAnswers);
console.log('Result:', result3);
console.log('Returns null:', result3 === null ? '✓' : '✗');
console.log('');

// Test 4: Wrong length array should return null
console.log('Test 4: Wrong length array');
const wrongLengthAnswers = [0, 1, 2];
const result4 = evaluate(wrongLengthAnswers);
console.log('Result:', result4);
console.log('Returns null:', result4 === null ? '✓' : '✗');
console.log('');

// Test 5: All answers favoring Application Gateway
console.log('Test 5: All answers favoring Application Gateway');
const agAnswers = [1, 1, 0, 0, 0, 0, 1]; // Answers that score high for AG
const result5 = evaluate(agAnswers);
console.log('Result service:', result5 ? result5.service : null);
console.log('Scores:', result5 ? result5.scores : null);
console.log('Reasons count:', result5 && result5.reasons ? result5.reasons.length : 0);
console.log('');

// Test 6: Tie-breaking - when all scores are equal, Application Gateway should win
console.log('Test 6: Tie-breaking test');
// Find answer combinations that might produce equal scores
const tieAnswers = [2, 3, 1, 1, 1, 1, 2]; // Trying to get equal scores
const result6 = evaluate(tieAnswers);
console.log('Result service:', result6 ? result6.service : null);
console.log('Scores:', result6 ? result6.scores : null);
console.log('Winner should be first alphabetically if tied');
console.log('');

console.log('=== All tests completed ===');
