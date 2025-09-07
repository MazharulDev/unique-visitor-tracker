import VisitorTracker from '../src/index.js';
import { createAnalytics } from '../src/middleware/express.js';

// Simple in-memory storage for testing
class TestStorage {
  constructor() {
    this.events = [];
  }

  save(event) {
    this.events.push(event);
  }

  getAll() {
    return this.events;
  }

  clear() {
    this.events = [];
  }
}

async function runTests() {
  console.log('🧪 Running analytics tests...\n');

  const storage = new TestStorage();
  const analytics = createAnalytics(storage);

  // Test 1: Unique visitor counting
  console.log('Test 1: Unique visitor counting');
  
  // Create some test events from different visitors
  const visitor1 = new VisitorTracker({ storage: 'memory' });
  const visitor2 = new VisitorTracker({ storage: 'memory' });
  const visitor3 = new VisitorTracker({ storage: 'memory' });

  // Simulate events
  const events = [
    { type: 'page_view', ts: '2025-01-01T10:00:00Z', visitorId: visitor1.getId(), client: { env: 'browser' } },
    { type: 'page_view', ts: '2025-01-01T10:05:00Z', visitorId: visitor1.getId(), client: { env: 'browser' } },
    { type: 'page_view', ts: '2025-01-01T11:00:00Z', visitorId: visitor2.getId(), client: { env: 'browser' } },
    { type: 'button_click', ts: '2025-01-01T11:30:00Z', visitorId: visitor2.getId(), client: { env: 'browser' } },
    { type: 'page_view', ts: '2025-01-01T12:00:00Z', visitorId: visitor3.getId(), client: { env: 'browser' } },
  ];

  events.forEach(event => storage.save(event));

  const uniqueCount = await analytics.getUniqueVisitorCount();
  console.log(`✅ Unique visitors: ${uniqueCount} (expected: 3)`);
  
  if (uniqueCount !== 3) {
    throw new Error(`Expected 3 unique visitors, got ${uniqueCount}`);
  }

  // Test 2: Visitor information retrieval
  console.log('\nTest 2: Visitor information retrieval');
  
  const visitorInfo = await analytics.getVisitorInfo(visitor2.getId());
  console.log(`✅ Visitor info for ${visitor2.getId()}:`);
  console.log(`   - First seen: ${visitorInfo.firstSeen}`);
  console.log(`   - Last seen: ${visitorInfo.lastSeen}`);
  console.log(`   - Total events: ${visitorInfo.totalEvents}`);
  console.log(`   - Events: ${visitorInfo.events.length}`);

  if (visitorInfo.totalEvents !== 2) {
    throw new Error(`Expected 2 events for visitor2, got ${visitorInfo.totalEvents}`);
  }

  if (visitorInfo.firstSeen !== '2025-01-01T11:00:00Z') {
    throw new Error(`Expected first seen to be 2025-01-01T11:00:00Z, got ${visitorInfo.firstSeen}`);
  }

  if (visitorInfo.lastSeen !== '2025-01-01T11:30:00Z') {
    throw new Error(`Expected last seen to be 2025-01-01T11:30:00Z, got ${visitorInfo.lastSeen}`);
  }

  // Test 3: Non-existent visitor
  console.log('\nTest 3: Non-existent visitor');
  
  const nonExistentInfo = await analytics.getVisitorInfo('uvt_nonexistent');
  console.log(`✅ Non-existent visitor info: ${nonExistentInfo}`);
  
  if (nonExistentInfo !== null) {
    throw new Error(`Expected null for non-existent visitor, got ${nonExistentInfo}`);
  }

  // Test 4: ID generation and persistence
  console.log('\nTest 4: ID generation and persistence');
  
  const tracker = new VisitorTracker({ storage: 'memory' });
  const id1 = tracker.getId();
  const id2 = tracker.getId();
  
  console.log(`✅ ID consistency: ${id1 === id2 ? 'PASS' : 'FAIL'}`);
  console.log(`   - ID format: ${id1.startsWith('uvt_') ? 'PASS' : 'FAIL'}`);
  console.log(`   - ID length: ${id1.length === 20 ? 'PASS' : 'FAIL'} (${id1.length} chars)`);

  if (id1 !== id2) {
    throw new Error('ID should be consistent across calls');
  }

  if (!id1.startsWith('uvt_')) {
    throw new Error('ID should start with uvt_ prefix');
  }

  // Test 5: Event tracking
  console.log('\nTest 5: Event tracking');
  
  const testTracker = new VisitorTracker({ storage: 'memory' });
  
  // Track without endpoint (client-side only)
  const pageResult = await testTracker.trackPage('/test-page', { source: 'test' });
  const eventResult = await testTracker.trackEvent('test_event', { value: 42 });

  console.log(`✅ Page tracking: ${pageResult.ok ? 'PASS' : 'FAIL'}`);
  console.log(`✅ Event tracking: ${eventResult.ok ? 'PASS' : 'FAIL'}`);
  console.log(`✅ Payload structure: ${pageResult.payload.visitorId ? 'PASS' : 'FAIL'}`);

  if (!pageResult.ok || !eventResult.ok) {
    throw new Error('Event tracking should succeed');
  }

  if (!pageResult.payload.visitorId || !pageResult.payload.ts) {
    throw new Error('Payload should contain visitorId and timestamp');
  }

  // Test 6: Reset ID functionality
  console.log('\nTest 6: Reset ID functionality');
  
  const originalId = testTracker.getId();
  const newId = testTracker.resetId();
  
  console.log(`✅ ID reset: ${originalId !== newId ? 'PASS' : 'FAIL'}`);
  console.log(`   - Original: ${originalId}`);
  console.log(`   - New: ${newId}`);

  if (originalId === newId) {
    throw new Error('Reset should generate a new ID');
  }

  // Test 7: Storage modes
  console.log('\nTest 7: Storage modes');
  
  const memoryTracker = new VisitorTracker({ storage: 'memory' });
  const localTracker = new VisitorTracker({ storage: 'localStorage' });
  const cookieTracker = new VisitorTracker({ storage: 'cookie' });
  
  console.log(`✅ Memory storage: ${memoryTracker.getId().startsWith('uvt_') ? 'PASS' : 'FAIL'}`);
  console.log(`✅ LocalStorage: ${localTracker.getId().startsWith('uvt_') ? 'PASS' : 'FAIL'}`);
  console.log(`✅ Cookie storage: ${cookieTracker.getId().startsWith('uvt_') ? 'PASS' : 'FAIL'}`);

  // Test 8: Analytics with more complex data
  console.log('\nTest 8: Complex analytics scenarios');
  
  storage.clear();
  
  // Simulate a week of activity
  const visitors = Array.from({ length: 10 }, () => new VisitorTracker({ storage: 'memory' }));
  const eventTypes = ['page_view', 'button_click', 'form_submit', 'download'];
  
  for (let day = 0; day < 7; day++) {
    for (let visitor of visitors.slice(0, Math.floor(Math.random() * 10) + 1)) {
      const eventCount = Math.floor(Math.random() * 5) + 1;
      for (let i = 0; i < eventCount; i++) {
        const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        storage.save({
          type: eventType,
          ts: new Date(2025, 0, day + 1, Math.floor(Math.random() * 24), Math.floor(Math.random() * 60)).toISOString(),
          visitorId: visitor.getId(),
          client: { env: 'browser', tz: 'UTC' },
          data: { day, eventIndex: i }
        });
      }
    }
  }

  const finalUniqueCount = await analytics.getUniqueVisitorCount();
  const totalEvents = storage.getAll().length;
  
  console.log(`✅ Week simulation:`);
  console.log(`   - Unique visitors: ${finalUniqueCount}`);
  console.log(`   - Total events: ${totalEvents}`);
  console.log(`   - Average events per visitor: ${(totalEvents / finalUniqueCount).toFixed(2)}`);

  // Test a specific visitor's journey
  const testVisitorId = visitors[0].getId();
  const journeyInfo = await analytics.getVisitorInfo(testVisitorId);
  
  console.log(`✅ Visitor journey for ${testVisitorId}:`);
  console.log(`   - Events: ${journeyInfo.totalEvents}`);
  console.log(`   - Duration: ${new Date(journeyInfo.lastSeen) - new Date(journeyInfo.firstSeen)}ms`);

  console.log('\n🎉 All tests passed!');
}

// Run the tests
runTests().catch(error => {
  console.error('❌ Test failed:', error.message);
  process.exit(1);
});
