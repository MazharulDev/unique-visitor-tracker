import express from 'express';
import { createReceiver, createAnalytics } from '../src/middleware/express.js';

const app = express();
app.use(express.json());

// In-memory storage for demo purposes
// In production, you'd use a database
const events = [];

// Simple storage interface for analytics
const storage = {
  getAll: () => events
};

// Create analytics instance
const analytics = createAnalytics(storage);

// Track events endpoint
app.post('/api/track', createReceiver({
  save: (evt) => {
    console.log('📊 New event:', evt.type, 'from visitor:', evt.visitorId);
    events.push(evt);
  },
  // Optional: Add authentication
  // allow: (req) => req.headers['x-api-key'] === process.env.API_KEY
}));

// Analytics endpoints
app.get('/api/analytics/visitors/count', async (req, res) => {
  try {
    const count = await analytics.getUniqueVisitorCount();
    res.json({ uniqueVisitors: count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/analytics/visitor/:id', async (req, res) => {
  try {
    const visitorInfo = await analytics.getVisitorInfo(req.params.id);
    if (!visitorInfo) {
      return res.status(404).json({ error: 'Visitor not found' });
    }
    res.json(visitorInfo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all events (for debugging)
app.get('/api/events', (req, res) => {
  res.json(events);
});

// Analytics dashboard endpoint
app.get('/api/analytics/dashboard', async (req, res) => {
  try {
    const uniqueVisitors = await analytics.getUniqueVisitorCount();
    const totalEvents = events.length;
    
    // Get visitor breakdown by type
    const eventTypes = {};
    events.forEach(event => {
      eventTypes[event.type] = (eventTypes[event.type] || 0) + 1;
    });

    // Get recent visitors (last 10)
    const recentVisitors = [...new Set(events.slice(-50).map(e => e.visitorId))].slice(-10);
    
    res.json({
      uniqueVisitors,
      totalEvents,
      eventTypes,
      recentVisitors
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve a simple HTML page for testing
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Visitor Tracker Demo</title>
      <script type="module">
        import VisitorTracker from '/tracker.js';
        
        const tracker = new VisitorTracker({
          endpoint: '/api/track',
          meta: { app: 'demo' }
        });
        
        console.log('Visitor ID:', tracker.getId());
        
        // Track page view
        tracker.trackPage();
        
        // Add click tracking
        document.addEventListener('click', (e) => {
          if (e.target.tagName === 'BUTTON') {
            tracker.trackEvent('button_click', { 
              button: e.target.textContent,
              timestamp: Date.now()
            });
          }
        });
        
        // Display analytics
        async function loadAnalytics() {
          const response = await fetch('/api/analytics/dashboard');
          const data = await response.json();
          document.getElementById('analytics').innerHTML = \`
            <h3>Analytics Dashboard</h3>
            <p>Unique Visitors: \${data.uniqueVisitors}</p>
            <p>Total Events: \${data.totalEvents}</p>
            <p>Event Types: \${JSON.stringify(data.eventTypes, null, 2)}</p>
          \`;
        }
        
        // Load analytics on page load and refresh every 5 seconds
        loadAnalytics();
        setInterval(loadAnalytics, 5000);
      </script>
    </head>
    <body>
      <h1>Visitor Tracker Demo</h1>
      <p>Your visitor ID is logged in the console.</p>
      
      <button>Click me!</button>
      <button>Another button</button>
      
      <div id="analytics"></div>
      
      <h3>API Endpoints:</h3>
      <ul>
        <li><a href="/api/analytics/visitors/count">Unique Visitor Count</a></li>
        <li><a href="/api/analytics/dashboard">Analytics Dashboard</a></li>
        <li><a href="/api/events">All Events</a></li>
      </ul>
    </body>
    </html>
  `);
});

// Serve the tracker script
app.get('/tracker.js', (req, res) => {
  res.sendFile(new URL('../src/index.js', import.meta.url).pathname);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log('📊 Analytics endpoints:');
  console.log(`   GET  /api/analytics/visitors/count - Get unique visitor count`);
  console.log(`   GET  /api/analytics/visitor/:id - Get specific visitor info`);
  console.log(`   GET  /api/analytics/dashboard - Get analytics dashboard`);
  console.log(`   POST /api/track - Track events`);
});
