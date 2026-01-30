#!/usr/bin/env node
const { generateToken } = require('../middleware/auth');

// Generate a new JWT token for testing
const token = generateToken({
  user: 'test-user',
  scope: 'devops-api'
});

console.log('Generated JWT Token:');
console.log(token);
console.log('\nUse this token in the X-JWT-KWY header');
