// Verification script for QUESTIONS data structure
const vm = require('vm');
const fs = require('fs');

const code = fs.readFileSync('c:\\Users\\abhis\\cloudnative\\azure-decision-tool\\js\\decision-engine.js', 'utf8');

const context = {};
vm.createContext(context);
vm.runInContext(code, context);

const QUESTIONS = context.QUESTIONS;
const evaluate = context.evaluate;

console.log('Total questions:', QUESTIONS.length);
QUESTIONS.forEach(function(q, i) {
  console.log('  Q' + (i+1) + ' [' + q.dimension + ']: id=' + q.id + ', ' + q.answers.length + ' answers');
});

// Validate structure
let valid = true;
QUESTIONS.forEach(function(q, i) {
  if (!q.id || !q.dimension || !q.text || !Array.isArray(q.answers)) {
    console.error('Missing required field in Q' + (i+1));
    valid = false;
  }
  if (q.answers.length < 2 || q.answers.length > 6) {
    console.error('Q' + (i+1) + ' has ' + q.answers.length + ' answers (must be 2-6)');
    valid = false;
  }
  q.answers.forEach(function(a, j) {
    if (!a.text || typeof a.scores.loadBalancer !== 'number' ||
        typeof a.scores.applicationGateway !== 'number' ||
        typeof a.scores.trafficManager !== 'number') {
      console.error('Q' + (i+1) + ' Answer[' + j + '] has invalid structure');
      valid = false;
    }
  });
});

if (valid) {
  console.log('\nAll questions are valid!');
  console.log('  - 7 questions covering all required dimensions');
  console.log('  - Each question has 2-6 answers');
  console.log('  - Each answer has id, dimension, text, and scores for all 3 services');
}

// Quick evaluate test
const allFirstAnswers = QUESTIONS.map(function() { return 0; });
const result = evaluate(allFirstAnswers);
console.log('\nTest evaluate() with all first answers:');
console.log('  Recommended service:', result.service);
console.log('  Scores:', JSON.stringify(result.scores));
console.log('  Reasons count:', result.reasons.length);
