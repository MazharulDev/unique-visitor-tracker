#!/usr/bin/env node

import VisitorTracker, { getVisitorId } from './src/index.js';
import { createAnalytics } from './src/middleware/express.js';

console.log('🎯 Unique Visitor Tracker Demo\n');

// Simple storage for demo
const events = [];
const storage = { getAll: () => events };
const analytics = createAnalytics(storage);

// Demo 1: Create unique visitor IDs
console.log('📋 Demo 1: Creating Unique Visitor IDs');
console.log('=====================================');

const visitor1 = new VisitorTracker({ storage: 'memory' });
const visitor2 = new VisitorTracker({ storage: 'memory' });
const visitor3 = new VisitorTracker({ storage: 'memory' });

console.log(`Visitor 1 ID: ${visitor1.getId()}`);
console.log(`Visitor 2 ID: ${visitor2.getId()}`);
console.log(`Visitor 3 ID: ${visitor3.getId()}`);

// Verify IDs are unique
const ids = [visitor1.getId(), visitor2.getId(), visitor3.getId()];
const uniqueIds = new Set(ids);
console.log(`✅ All IDs are unique: ${uniqueIds.size === 3 ? 'YES' : 'NO'}\n`);

// Demo 2: Track events
console.log('📊 Demo 2: Tracking Events');
console.log('==========================');

// Simulate visitor 1 journey
console.log('Visitor 1 journey:');
await visitor1.trackPage('/home');
await visitor1.trackEvent('button_click', { button: 'signup' });
await visitor1.trackPage('/signup');
await visitor1.trackEvent('form_submit', { form: 'registration' });

// Simulate visitor 2 journey  
console.log('Visitor 2 journey:');
await visitor2.trackPage('/home');
await visitor2.trackEvent('button_click', { button: 'learn_more' });
await visitor2.trackPage('/about');

// Simulate visitor 3 journey
console.log('Visitor 3 journey:');
await visitor3.trackPage('/home');
await visitor3.trackPage('/products');
await visitor3.trackEvent('product_view', { product: 'widget-123' });
await visitor3.trackEvent('add_to_cart', { product: 'widget-123', quantity: 2 });

// Since we don't have an endpoint, manually add events to storage for analytics demo
const mockEvents = [
  { type: 'page_view', ts: new Date().toISOString(), visitorId: visitor1.getId(), client: { env: 'browser' }, data: { path: '/home' } },
  { type: 'button_click', ts: new Date().toISOString(), visitorId: visitor1.getId(), client: { env: 'browser' }, data: { button: 'signup' } },
  { type: 'page_view', ts: new Date().toISOString(), visitorId: visitor1.getId(), client: { env: 'browser' }, data: { path: '/signup' } },
  { type: 'form_submit', ts: new Date().toISOString(), visitorId: visitor1.getId(), client: { env: 'browser' }, data: { form: 'registration' } },
  
  { type: 'page_view', ts: new Date().toISOString(), visitorId: visitor2.getId(), client: { env: 'browser' }, data: { path: '/home' } },
  { type: 'button_click', ts: new Date().toISOString(), visitorId: visitor2.getId(), client: { env: 'browser' }, data: { button: 'learn_more' } },
  { type: 'page_view', ts: new Date().toISOString(), visitorId: visitor2.getId(), client: { env: 'browser' }, data: { path: '/about' } },
  
  { type: 'page_view', ts: new Date().toISOString(), visitorId: visitor3.getId(), client: { env: 'browser' }, data: { path: '/home' } },
  { type: 'page_view', ts: new Date().toISOString(), visitorId: visitor3.getId(), client: { env: 'browser' }, data: { path: '/products' } },
  { type: 'product_view', ts: new Date().toISOString(), visitorId: visitor3.getId(), client: { env: 'browser' }, data: { product: 'widget-123' } },
  { type: 'add_to_cart', ts: new Date().toISOString(), visitorId: visitor3.getId(), client: { env: 'browser' }, data: { product: 'widget-123', quantity: 2 } },
];

mockEvents.forEach(event => events.push(event));
console.log(`✅ Tracked ${mockEvents.length} events\n`);

// Demo 3: Count unique visitors
console.log('👥 Demo 3: Counting Unique Visitors');
console.log('===================================');

const uniqueVisitorCount = await analytics.getUniqueVisitorCount();
console.log(`Total unique visitors: ${uniqueVisitorCount}`);
console.log(`Total events tracked: ${events.length}\n`);

// Demo 4: Get visitor information
console.log('🔍 Demo 4: Getting Visitor Information');
console.log('=====================================');

for (const visitor of [visitor1, visitor2, visitor3]) {
  const visitorInfo = await analytics.getVisitorInfo(visitor.getId());
  
  console.log(`\nVisitor: ${visitorInfo.visitorId}`);
  console.log(`First seen: ${visitorInfo.firstSeen}`);
  console.log(`Last seen: ${visitorInfo.lastSeen}`);
  console.log(`Total events: ${visitorInfo.totalEvents}`);
  console.log(`Event types: ${visitorInfo.events.map(e => e.type).join(', ')}`);
}

// Demo 5: Advanced analytics
console.log('\n📈 Demo 5: Advanced Analytics');
console.log('=============================');

// Event type breakdown
const eventTypes = {};
events.forEach(event => {
  eventTypes[event.type] = (eventTypes[event.type] || 0) + 1;
});

console.log('\nEvent type breakdown:');
Object.entries(eventTypes).forEach(([type, count]) => {
  console.log(`  ${type}: ${count} events`);
});

// Visitor engagement levels
console.log('\nVisitor engagement levels:');
for (const visitor of [visitor1, visitor2, visitor3]) {
  const visitorInfo = await analytics.getVisitorInfo(visitor.getId());
  const engagement = visitorInfo.totalEvents >= 4 ? 'High' : 
                    visitorInfo.totalEvents >= 2 ? 'Medium' : 'Low';
  console.log(`  ${visitor.getId()}: ${engagement} (${visitorInfo.totalEvents} events)`);
}

// Demo 6: Helper functions
console.log('\n🛠️  Demo 6: Helper Functions');
console.log('============================');

// Get visitor ID without creating tracker instance
const quickId = getVisitorId({ storage: 'memory' });
console.log(`Quick visitor ID: ${quickId}`);

// ID reset demonstration
console.log('\nID reset demonstration:');
const originalId = visitor1.getId();
const newId = visitor1.resetId();
console.log(`Original ID: ${originalId}`);
console.log(`New ID after reset: ${newId}`);
console.log(`IDs are different: ${originalId !== newId ? 'YES' : 'NO'}`);

console.log('\n🎉 Demo completed successfully!');
console.log('\nKey Features Demonstrated:');
console.log('✅ Unique visitor ID generation');
console.log('✅ Event tracking (page views, custom events)');
console.log('✅ Unique visitor counting');
console.log('✅ Detailed visitor information retrieval');
console.log('✅ Analytics and insights');
console.log('✅ ID management (reset functionality)');

console.log('\n📚 Next Steps:');
console.log('- Run `npm run example:server` to see the full server example');
console.log('- Check out examples/ directory for more usage patterns');
console.log('- Integrate with your preferred database using storage adapters');
console.log('- Build analytics dashboards using the provided functions');
