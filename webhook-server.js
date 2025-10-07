const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Store for webhook data (in production, use a proper database)
let webhookStore = {};

// Webhook endpoint
app.post('/api/webhook', (req, res) => {
  try {
    const webhookData = req.body;
    console.log('Received webhook:', webhookData);

    // Store the webhook data
    if (webhookData.job_id) {
      webhookStore[webhookData.job_id] = webhookData;
    }

    // Forward to frontend via WebSocket or just store for polling
    // For now, we'll just store it and the frontend can poll

    res.json({ status: 'received', job_id: webhookData.job_id });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get webhook data (for frontend polling)
app.get('/api/webhook/:jobId', (req, res) => {
  const jobId = req.params.jobId;
  const data = webhookStore[jobId];

  if (data) {
    res.json(data);
  } else {
    res.status(404).json({ error: 'Webhook data not found' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Webhook server running on http://localhost:${PORT}`);
  console.log(`Webhook endpoint: POST http://localhost:${PORT}/api/webhook`);
});
