import VisitorTracker, { getVisitorId, trackVisit } from '../src/index.js';

// Example 1: Basic usage with full tracking
console.log('=== Example 1: Basic Usage ===');

const tracker = new VisitorTracker({
  endpoint: '/api/track',
  storage: 'auto', // Will use localStorage, fallback to cookies, then memory
  meta: { 
    projectId: 'my-app',
    version: '1.0.0'
  }
});

// Get the unique visitor ID
const visitorId = tracker.getId();
console.log('Visitor ID:', visitorId);

// Track a page view
await tracker.trackPage('/home', { 
  referrer: document.referrer,
  utm_source: 'google'
});

// Track custom events
await tracker.trackEvent('button_click', { 
  button: 'signup',
  location: 'header'
});

await tracker.trackEvent('form_submit', {
  form: 'newsletter',
  email_provided: true
});

// Example 2: Quick single-call tracking
console.log('\n=== Example 2: Quick Tracking ===');

// For simple page tracking without creating an instance
await trackVisit('/api/track', '/landing-page', 
  { campaign: 'summer-sale' }, 
  { source: 'email' }
);

// Example 3: Get visitor ID without tracking
console.log('\n=== Example 3: ID Only ===');

const idOnly = getVisitorId({ storage: 'localStorage' });
console.log('ID from localStorage:', idOnly);

// Example 4: Client-side analytics (if no endpoint provided)
console.log('\n=== Example 4: Client-side Only ===');

const clientTracker = new VisitorTracker({
  // No endpoint - events stay client-side
  storage: 'memory',
  meta: { mode: 'client-only' }
});

// These will return the payload instead of sending to server
const pageResult = await clientTracker.trackPage('/dashboard');
const eventResult = await clientTracker.trackEvent('feature_used', { feature: 'export' });

console.log('Page tracking result:', pageResult);
console.log('Event tracking result:', eventResult);

// Example 5: Advanced usage with error handling
console.log('\n=== Example 5: Advanced Usage ===');

const advancedTracker = new VisitorTracker({
  endpoint: '/api/track',
  storage: 'cookie',
  meta: { 
    app: 'advanced-app',
    userId: 'user123' // If you have authenticated users
  }
});

try {
  // Track with additional context
  const result = await advancedTracker.trackEvent('purchase', {
    productId: 'prod-123',
    amount: 29.99,
    currency: 'USD',
    timestamp: new Date().toISOString()
  });
  
  if (result.ok) {
    console.log('✅ Event tracked successfully');
  } else {
    console.log('❌ Failed to track event:', result.error);
  }
} catch (error) {
  console.error('Error tracking event:', error);
}

// Example 6: Reset visitor ID (for testing or privacy)
console.log('\n=== Example 6: Reset ID ===');

console.log('Original ID:', tracker.getId());
const newId = tracker.resetId();
console.log('New ID after reset:', newId);

// Example 7: Track user journey
console.log('\n=== Example 7: User Journey Tracking ===');

const journeyTracker = new VisitorTracker({
  endpoint: '/api/track',
  meta: { journey: 'onboarding' }
});

// Track a complete user journey
const journey = [
  { step: 'landing', page: '/welcome' },
  { step: 'signup_form', page: '/signup' },
  { step: 'email_verification', page: '/verify' },
  { step: 'profile_setup', page: '/profile' },
  { step: 'onboarding_complete', page: '/dashboard' }
];

for (const step of journey) {
  await journeyTracker.trackPage(step.page, { 
    journey_step: step.step,
    step_timestamp: Date.now()
  });
  
  // Simulate some delay between steps
  await new Promise(resolve => setTimeout(resolve, 100));
}

console.log('✅ User journey tracked successfully');

// Example 8: E-commerce tracking
console.log('\n=== Example 8: E-commerce Tracking ===');

const ecommerceTracker = new VisitorTracker({
  endpoint: '/api/track',
  meta: { store: 'my-shop' }
});

// Track product views
await ecommerceTracker.trackEvent('product_view', {
  productId: 'shirt-123',
  category: 'clothing',
  price: 25.99
});

// Track add to cart
await ecommerceTracker.trackEvent('add_to_cart', {
  productId: 'shirt-123',
  quantity: 2,
  cartTotal: 51.98
});

// Track purchase
await ecommerceTracker.trackEvent('purchase', {
  orderId: 'order-456',
  items: [
    { productId: 'shirt-123', quantity: 2, price: 25.99 }
  ],
  total: 51.98,
  paymentMethod: 'credit_card'
});

console.log('✅ E-commerce events tracked successfully');

// Example 9: Performance tracking
console.log('\n=== Example 9: Performance Tracking ===');

const perfTracker = new VisitorTracker({
  endpoint: '/api/track',
  meta: { performance: true }
});

// Track page load performance
if (typeof window !== 'undefined' && window.performance) {
  const navigation = performance.getEntriesByType('navigation')[0];
  
  await perfTracker.trackEvent('page_performance', {
    loadTime: navigation.loadEventEnd - navigation.loadEventStart,
    domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
    firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime || null,
    firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || null
  });
}

console.log('✅ All examples completed!');
