const jwt = require('jsonwebtoken');

const API_KEY = process.env.API_KEY || '2f5ae96c-b558-4c7b-a590-a501ae1c3f6c';
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Validate API Key from X-Parse-REST-API-Key header
const validateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-parse-rest-api-key'];

  if (!apiKey) {
    return res.status(401).send('ERROR');
  }

  if (apiKey !== API_KEY) {
    return res.status(403).send('ERROR');
  }

  next();
};

// Validate JWT from X-JWT-KWY header
const validateJwt = (req, res, next) => {
  const token = req.headers['x-jwt-kwy'];

  if (!token) {
    return res.status(401).send('ERROR');
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).send('ERROR');
  }
};

// Generate JWT token (utility for testing/client use)
const generateToken = (payload = {}) => {
  const { v4: uuidv4 } = require('uuid');

  const tokenPayload = {
    ...payload,
    transactionId: uuidv4(),
    iat: Math.floor(Date.now() / 1000)
  };

  return jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '1h' });
};

module.exports = {
  validateApiKey,
  validateJwt,
  generateToken,
  API_KEY,
  JWT_SECRET
};
