const { generateToken, API_KEY, JWT_SECRET } = require('../src/middleware/auth');
const jwt = require('jsonwebtoken');

describe('Auth Module', () => {
  describe('generateToken', () => {
    it('should generate a valid JWT token', () => {
      const token = generateToken({ user: 'test' });

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
    });

    it('should include transactionId in token payload', () => {
      const token = generateToken({ user: 'test' });
      const decoded = jwt.verify(token, JWT_SECRET);

      expect(decoded.transactionId).toBeDefined();
      expect(decoded.user).toBe('test');
    });

    it('should generate unique transactionId for each token', () => {
      const token1 = generateToken();
      const token2 = generateToken();

      const decoded1 = jwt.verify(token1, JWT_SECRET);
      const decoded2 = jwt.verify(token2, JWT_SECRET);

      expect(decoded1.transactionId).not.toBe(decoded2.transactionId);
    });

    it('should include custom payload in token', () => {
      const token = generateToken({ customField: 'customValue' });
      const decoded = jwt.verify(token, JWT_SECRET);

      expect(decoded.customField).toBe('customValue');
    });
  });

  describe('API_KEY', () => {
    it('should have the correct API key value', () => {
      expect(API_KEY).toBe('2f5ae96c-b558-4c7b-a590-a501ae1c3f6c');
    });
  });
});
