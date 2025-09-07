import type { IncomingMessage } from 'http';

export type SaveFn = (event: object, req: IncomingMessage) => Promise<void> | void;

export interface VisitorInfo {
  visitorId: string;
  firstSeen: string;
  lastSeen: string;
  totalEvents: number;
  client: {
    env: string;
    tz?: string;
    lang?: string;
    ua?: string;
    screen?: { w: number; h: number; dpr: number };
  };
  events: object[];
}

export interface Storage {
  getAll(): Promise<object[]> | object[];
}

export interface Analytics {
  getUniqueVisitorCount(): Promise<number>;
  getVisitorInfo(visitorId: string): Promise<VisitorInfo | null>;
}

export function createReceiver(opts: { save: SaveFn, allow?: (req: IncomingMessage) => boolean }): any;
export function createAnalytics(storage: Storage): Analytics;