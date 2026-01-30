const express = require('express');
const { validateApiKey, validateJwt } = require('./middleware/auth');
const devopsRouter = require('./routes/devops');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// DevOps endpoint with authentication
app.use('/DevOps', validateApiKey, validateJwt, devopsRouter);

// Handle 404 for other routes
app.use('*', (req, res) => {
  res.status(404).send('ERROR');
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('ERROR');
});

// Only start server if not in test mode
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Microservice running on port ${PORT}`);
  });
}

module.exports = app;
