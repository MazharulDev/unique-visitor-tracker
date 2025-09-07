import VisitorTracker from '../src/index.js';

const tracker = new VisitorTracker({ endpoint: null, storage: 'memory' });
const id1 = tracker.getId();
const id2 = tracker.getId();
if (id1 !== id2) throw new Error('ID not stable across calls');

await tracker.trackPage('/');
await tracker.trackEvent('demo', { ok: true });

console.log('smoke OK', { id: id1 });