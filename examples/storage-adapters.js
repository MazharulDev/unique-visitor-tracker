// Example storage adapters for different databases
// These show how to integrate the analytics with various storage solutions

// 1. MongoDB Storage Adapter
export class MongoStorage {
  constructor(collection) {
    this.collection = collection; // MongoDB collection
  }

  async save(event) {
    await this.collection.insertOne(event);
  }

  async getAll() {
    return await this.collection.find({}).toArray();
  }

  async getByVisitorId(visitorId) {
    return await this.collection.find({ visitorId }).toArray();
  }

  async getUniqueVisitorCount() {
    const pipeline = [
      { $group: { _id: "$visitorId" } },
      { $count: "uniqueVisitors" }
    ];
    const result = await this.collection.aggregate(pipeline).toArray();
    return result[0]?.uniqueVisitors || 0;
  }
}

// 2. PostgreSQL Storage Adapter
export class PostgreSQLStorage {
  constructor(pool) {
    this.pool = pool; // pg pool instance
  }

  async save(event) {
    const query = `
      INSERT INTO visitor_events (
        type, ts, visitor_id, client_data, meta_data, event_data, received_at, ip_hash
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `;
    
    await this.pool.query(query, [
      event.type,
      event.ts,
      event.visitorId,
      JSON.stringify(event.client),
      JSON.stringify(event.meta || {}),
      JSON.stringify(event.data || {}),
      event.receivedAt,
      event.ipHash
    ]);
  }

  async getAll() {
    const result = await this.pool.query('SELECT * FROM visitor_events ORDER BY ts');
    return result.rows.map(row => ({
      type: row.type,
      ts: row.ts,
      visitorId: row.visitor_id,
      client: JSON.parse(row.client_data),
      ...JSON.parse(row.meta_data),
      data: JSON.parse(row.event_data),
      receivedAt: row.received_at,
      ipHash: row.ip_hash
    }));
  }

  async getByVisitorId(visitorId) {
    const result = await this.pool.query(
      'SELECT * FROM visitor_events WHERE visitor_id = $1 ORDER BY ts',
      [visitorId]
    );
    return result.rows;
  }

  async getUniqueVisitorCount() {
    const result = await this.pool.query(
      'SELECT COUNT(DISTINCT visitor_id) as count FROM visitor_events'
    );
    return parseInt(result.rows[0].count);
  }
}

// 3. Redis Storage Adapter (for high-performance scenarios)
export class RedisStorage {
  constructor(redisClient) {
    this.redis = redisClient;
    this.eventsKey = 'visitor:events';
    this.visitorsKey = 'visitor:unique';
  }

  async save(event) {
    // Store event
    await this.redis.lpush(this.eventsKey, JSON.stringify(event));
    
    // Track unique visitor
    await this.redis.sadd(this.visitorsKey, event.visitorId);
    
    // Store visitor-specific events
    const visitorEventsKey = `visitor:${event.visitorId}:events`;
    await this.redis.lpush(visitorEventsKey, JSON.stringify(event));
    
    // Set expiration (optional - e.g., 30 days)
    await this.redis.expire(visitorEventsKey, 30 * 24 * 60 * 60);
  }

  async getAll() {
    const events = await this.redis.lrange(this.eventsKey, 0, -1);
    return events.map(event => JSON.parse(event)).reverse();
  }

  async getByVisitorId(visitorId) {
    const visitorEventsKey = `visitor:${visitorId}:events`;
    const events = await this.redis.lrange(visitorEventsKey, 0, -1);
    return events.map(event => JSON.parse(event)).reverse();
  }

  async getUniqueVisitorCount() {
    return await this.redis.scard(this.visitorsKey);
  }
}

// 4. File System Storage Adapter (for simple deployments)
import { promises as fs } from 'fs';
import path from 'path';

export class FileSystemStorage {
  constructor(dataDir = './data') {
    this.dataDir = dataDir;
    this.eventsFile = path.join(dataDir, 'events.jsonl');
    this.ensureDataDir();
  }

  async ensureDataDir() {
    try {
      await fs.mkdir(this.dataDir, { recursive: true });
    } catch (error) {
      // Directory might already exist
    }
  }

  async save(event) {
    const eventLine = JSON.stringify(event) + '\n';
    await fs.appendFile(this.eventsFile, eventLine);
  }

  async getAll() {
    try {
      const data = await fs.readFile(this.eventsFile, 'utf8');
      return data.trim().split('\n')
        .filter(line => line.trim())
        .map(line => JSON.parse(line));
    } catch (error) {
      if (error.code === 'ENOENT') {
        return []; // File doesn't exist yet
      }
      throw error;
    }
  }

  async getByVisitorId(visitorId) {
    const allEvents = await this.getAll();
    return allEvents.filter(event => event.visitorId === visitorId);
  }

  async getUniqueVisitorCount() {
    const allEvents = await this.getAll();
    const uniqueVisitors = new Set(allEvents.map(event => event.visitorId));
    return uniqueVisitors.size;
  }
}

// 5. SQLite Storage Adapter (for lightweight deployments)
export class SQLiteStorage {
  constructor(db) {
    this.db = db; // better-sqlite3 database instance
    this.initTable();
  }

  initTable() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS visitor_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        ts TEXT NOT NULL,
        visitor_id TEXT NOT NULL,
        client_data TEXT,
        meta_data TEXT,
        event_data TEXT,
        received_at TEXT,
        ip_hash TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create index for better performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_visitor_id ON visitor_events(visitor_id);
      CREATE INDEX IF NOT EXISTS idx_ts ON visitor_events(ts);
    `);
  }

  save(event) {
    const stmt = this.db.prepare(`
      INSERT INTO visitor_events (
        type, ts, visitor_id, client_data, meta_data, event_data, received_at, ip_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      event.type,
      event.ts,
      event.visitorId,
      JSON.stringify(event.client),
      JSON.stringify(event.meta || {}),
      JSON.stringify(event.data || {}),
      event.receivedAt,
      event.ipHash
    );
  }

  getAll() {
    const stmt = this.db.prepare('SELECT * FROM visitor_events ORDER BY ts');
    return stmt.all().map(row => ({
      type: row.type,
      ts: row.ts,
      visitorId: row.visitor_id,
      client: JSON.parse(row.client_data),
      ...JSON.parse(row.meta_data),
      data: JSON.parse(row.event_data),
      receivedAt: row.received_at,
      ipHash: row.ip_hash
    }));
  }

  getByVisitorId(visitorId) {
    const stmt = this.db.prepare(
      'SELECT * FROM visitor_events WHERE visitor_id = ? ORDER BY ts'
    );
    return stmt.all(visitorId);
  }

  getUniqueVisitorCount() {
    const stmt = this.db.prepare(
      'SELECT COUNT(DISTINCT visitor_id) as count FROM visitor_events'
    );
    return stmt.get().count;
  }
}

// Usage examples:

/*
// MongoDB example:
import { MongoClient } from 'mongodb';
import { createReceiver, createAnalytics } from 'unique-visitor-tracker/middleware/express';

const client = new MongoClient('mongodb://localhost:27017');
const db = client.db('analytics');
const collection = db.collection('visitor_events');
const storage = new MongoStorage(collection);

app.post('/api/track', createReceiver({
  save: (event) => storage.save(event)
}));

const analytics = createAnalytics(storage);

// PostgreSQL example:
import pg from 'pg';
const pool = new pg.Pool({ connectionString: 'postgresql://...' });
const storage = new PostgreSQLStorage(pool);

// Redis example:
import Redis from 'ioredis';
const redis = new Redis('redis://localhost:6379');
const storage = new RedisStorage(redis);

// File system example:
const storage = new FileSystemStorage('./analytics-data');

// SQLite example:
import Database from 'better-sqlite3';
const db = new Database('analytics.db');
const storage = new SQLiteStorage(db);
*/
