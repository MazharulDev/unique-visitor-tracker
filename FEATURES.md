# Unique Visitor Tracker - Complete Feature Set

Your npm package now has **complete functionality** for counting unique visitors, creating user IDs, and getting detailed user information. Here's what's available:

## ✅ Core Features Implemented

### 1. **Unique Visitor ID Generation**
- **Automatic ID creation** with `uvt_` prefix (e.g., `uvt_abc123def456`)
- **Cryptographically secure** random generation when possible
- **Persistent across sessions** using localStorage, cookies, or memory
- **Privacy-first** - no personal data required

<augment_code_snippet path="src/internal/id.js" mode="EXCERPT">
````javascript
export function generateId() {
  return `uvt_${nanoid(16)}`;
}
````
</augment_code_snippet>

### 2. **Unique Visitor Counting**
- **Count total unique visitors** across all time
- **Efficient deduplication** using visitor IDs
- **Real-time updates** as new visitors arrive

<augment_code_snippet path="src/middleware/express.js" mode="EXCERPT">
````javascript
async getUniqueVisitorCount() {
  const events = await storage.getAll();
  const uniqueVisitors = new Set(events.map(e => e.visitorId));
  return uniqueVisitors.size;
}
````
</augment_code_snippet>

### 3. **Detailed Visitor Information**
- **Complete visitor profile** including first/last seen dates
- **Full event history** for each visitor
- **Client context** (browser, timezone, language, screen size)
- **Event analytics** (total events, event types)

<augment_code_snippet path="src/middleware/express.js" mode="EXCERPT">
````javascript
async getVisitorInfo(visitorId) {
  const events = await storage.getAll();
  const visitorEvents = events.filter(e => e.visitorId === visitorId);
  
  return {
    visitorId,
    firstSeen: firstEvent.ts,
    lastSeen: lastEvent.ts,
    totalEvents: visitorEvents.length,
    client: firstEvent.client,
    events: visitorEvents
  };
}
````
</augment_code_snippet>

## 🚀 Quick Start

### Client-Side Usage
```javascript
import VisitorTracker from 'unique-visitor-tracker';

const tracker = new VisitorTracker({
  endpoint: '/api/track',
  storage: 'auto'
});

// Get unique visitor ID
const visitorId = tracker.getId();

// Track events
await tracker.trackPage('/home');
await tracker.trackEvent('button_click', { button: 'signup' });
```

### Server-Side Analytics
```javascript
import { createReceiver, createAnalytics } from 'unique-visitor-tracker/middleware/express';

const events = [];
const storage = { getAll: () => events };
const analytics = createAnalytics(storage);

// Count unique visitors
const count = await analytics.getUniqueVisitorCount();

// Get visitor details
const info = await analytics.getVisitorInfo('uvt_abc123');
```

## 📊 Analytics Dashboard Example

Run the complete server example to see a working analytics dashboard:

```bash
npm run example:server
```

This provides endpoints for:
- `GET /api/analytics/visitors/count` - Unique visitor count
- `GET /api/analytics/visitor/:id` - Specific visitor information
- `GET /api/analytics/dashboard` - Complete analytics overview

## 🗄️ Database Integration

The package works with any database through storage adapters:

- **MongoDB** - Document-based storage
- **PostgreSQL** - Relational database
- **Redis** - High-performance caching
- **SQLite** - Lightweight embedded database
- **File System** - Simple file-based storage

See `examples/storage-adapters.js` for complete implementations.

## 🔒 Privacy & Security

- **No personal data** collected by default
- **Anonymous visitor IDs** only
- **IP address hashing** for privacy compliance
- **Configurable data retention**
- **GDPR/CCPA friendly** when used properly

## 📈 Event Tracking

Track any custom events with flexible data:

```javascript
// E-commerce tracking
await tracker.trackEvent('purchase', {
  orderId: 'order-123',
  total: 99.99,
  items: [{ product: 'widget', quantity: 2 }]
});

// User engagement
await tracker.trackEvent('feature_used', {
  feature: 'export',
  duration: 1500
});

// Performance monitoring
await tracker.trackEvent('page_performance', {
  loadTime: 850,
  firstPaint: 200
});
```

## 🧪 Testing

Run the comprehensive test suite:

```bash
npm test              # Run all tests
npm run test:smoke    # Basic functionality
npm run test:analytics # Analytics features
npm run demo          # Interactive demo
```

## 📁 File Structure

```
src/
├── index.js                 # Main VisitorTracker class
├── internal/
│   ├── id.js               # ID generation
│   ├── storage.js          # Storage adapters
│   ├── transport.js        # Network transport
│   └── ua.js               # Client context
└── middleware/
    └── express.js          # Server middleware + analytics

examples/
├── complete-server-example.js  # Full server with dashboard
├── client-usage.js            # Client-side examples
├── storage-adapters.js        # Database integrations
└── react-usage.jsx           # React integration

tests/
├── smoke.js                   # Basic tests
└── analytics.test.js         # Analytics tests
```

## 🎯 Use Cases

This package is perfect for:

- **Website analytics** - Track page views and user interactions
- **A/B testing** - Identify unique users across experiments
- **User journey analysis** - Understand how users navigate your site
- **Performance monitoring** - Track loading times and user experience
- **E-commerce analytics** - Monitor shopping behavior and conversions
- **Privacy-compliant tracking** - GDPR/CCPA friendly analytics

## 🔧 Advanced Configuration

### Custom Storage
```javascript
const customStorage = {
  async getAll() { /* your implementation */ },
  async save(event) { /* your implementation */ }
};

const analytics = createAnalytics(customStorage);
```

### Authentication
```javascript
app.post('/api/track', createReceiver({
  save: (event) => database.save(event),
  allow: (req) => req.headers['x-api-key'] === process.env.API_KEY
}));
```

### Multiple Projects
```javascript
const tracker = new VisitorTracker({
  endpoint: '/api/track',
  meta: { 
    projectId: 'my-app',
    environment: 'production'
  }
});
```

## 📚 Documentation

- **README.md** - Main documentation
- **examples/** - Complete usage examples
- **types/** - TypeScript definitions
- **tests/** - Test suite and examples

Your package is now **production-ready** with all the features you requested! 🎉
