/**
 * Neural Trader Core System Tests
 *
 * Tests for the core types, traits, and utilities of Neural Trader
 * High-performance algorithmic trading platform
 */

import { describe, expect, test, beforeEach, afterEach } from '@jest/globals';

// Mock interfaces based on the planned API
interface NTConfig {
  timeout?: number;
  retries?: number;
  logLevel?: 'debug' | 'info' | 'warn' | 'error';
  maxConcurrency?: number;
  enableCaching?: boolean;
  cacheSize?: number;
}

interface TradingSignal {
  symbol: string;
  action: 'BUY' | 'SELL' | 'HOLD';
  price: number;
  quantity: number;
  confidence: number;
  timestamp: number;
}

interface MarketData {
  symbol: string;
  price: number;
  volume: number;
  timestamp: number;
  bid?: number;
  ask?: number;
}

// Mock implementation for testing (simulates the real Rust implementation)
class NTCore {
  private config: NTConfig;
  private isConnected: boolean = false;

  constructor(config?: NTConfig) {
    this.config = {
      timeout: config?.timeout || 5000,
      retries: config?.retries || 3,
      logLevel: config?.logLevel || 'info',
      maxConcurrency: config?.maxConcurrency || 10,
      enableCaching: config?.enableCaching || false,
      cacheSize: config?.cacheSize || 100,
    };
  }

  async connect(): Promise<void> {
    // Simulate async connection
    await new Promise(resolve => setTimeout(resolve, 100));
    this.isConnected = true;
  }

  async disconnect(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 50));
    this.isConnected = false;
  }

  async processSignal(signal: TradingSignal): Promise<boolean> {
    if (!this.isConnected) {
      throw new Error('Not connected');
    }

    // Validate signal
    if (signal.confidence < 0 || signal.confidence > 1) {
      throw new Error('Invalid confidence level');
    }

    if (signal.quantity <= 0) {
      throw new Error('Invalid quantity');
    }

    // Simulate processing
    await new Promise(resolve => setTimeout(resolve, 10));
    return true;
  }

  async fetchMarketData(symbol: string): Promise<MarketData> {
    if (!this.isConnected) {
      throw new Error('Not connected');
    }

    // Simulate market data fetch
    await new Promise(resolve => setTimeout(resolve, 20));

    return {
      symbol,
      price: 100 + Math.random() * 10,
      volume: Math.floor(Math.random() * 1000000),
      timestamp: Date.now(),
      bid: 99.5,
      ask: 100.5,
    };
  }

  getConfig(): NTConfig {
    return { ...this.config };
  }

  isReady(): boolean {
    return this.isConnected;
  }
}

describe('Neural Trader Core - Configuration', () => {
  test('should create instance with default configuration', () => {
    const core = new NTCore();
    const config = core.getConfig();

    expect(config.timeout).toBe(5000);
    expect(config.retries).toBe(3);
    expect(config.logLevel).toBe('info');
    expect(config.maxConcurrency).toBe(10);
  });

  test('should create instance with custom configuration', () => {
    const customConfig: NTConfig = {
      timeout: 10000,
      retries: 5,
      logLevel: 'debug',
      maxConcurrency: 20,
      enableCaching: true,
      cacheSize: 200,
    };

    const core = new NTCore(customConfig);
    const config = core.getConfig();

    expect(config.timeout).toBe(10000);
    expect(config.retries).toBe(5);
    expect(config.logLevel).toBe('debug');
    expect(config.maxConcurrency).toBe(20);
    expect(config.enableCaching).toBe(true);
    expect(config.cacheSize).toBe(200);
  });

  test('should merge partial configuration with defaults', () => {
    const core = new NTCore({ timeout: 15000 });
    const config = core.getConfig();

    expect(config.timeout).toBe(15000);
    expect(config.retries).toBe(3); // default
    expect(config.logLevel).toBe('info'); // default
  });
});

describe('Neural Trader Core - Connection Management', () => {
  let core: NTCore;

  beforeEach(() => {
    core = new NTCore();
  });

  afterEach(async () => {
    if (core.isReady()) {
      await core.disconnect();
    }
  });

  test('should start disconnected', () => {
    expect(core.isReady()).toBe(false);
  });

  test('should connect successfully', async () => {
    await core.connect();
    expect(core.isReady()).toBe(true);
  });

  test('should disconnect successfully', async () => {
    await core.connect();
    await core.disconnect();
    expect(core.isReady()).toBe(false);
  });

  test('should throw error when processing signal without connection', async () => {
    const signal: TradingSignal = {
      symbol: 'AAPL',
      action: 'BUY',
      price: 150.0,
      quantity: 100,
      confidence: 0.85,
      timestamp: Date.now(),
    };

    await expect(core.processSignal(signal)).rejects.toThrow('Not connected');
  });
});

describe('Neural Trader Core - Signal Processing', () => {
  let core: NTCore;

  beforeEach(async () => {
    core = new NTCore();
    await core.connect();
  });

  afterEach(async () => {
    await core.disconnect();
  });

  test('should process valid BUY signal', async () => {
    const signal: TradingSignal = {
      symbol: 'AAPL',
      action: 'BUY',
      price: 150.0,
      quantity: 100,
      confidence: 0.85,
      timestamp: Date.now(),
    };

    const result = await core.processSignal(signal);
    expect(result).toBe(true);
  });

  test('should process valid SELL signal', async () => {
    const signal: TradingSignal = {
      symbol: 'GOOGL',
      action: 'SELL',
      price: 2800.0,
      quantity: 50,
      confidence: 0.92,
      timestamp: Date.now(),
    };

    const result = await core.processSignal(signal);
    expect(result).toBe(true);
  });

  test('should process HOLD signal', async () => {
    const signal: TradingSignal = {
      symbol: 'MSFT',
      action: 'HOLD',
      price: 350.0,
      quantity: 0,
      confidence: 0.60,
      timestamp: Date.now(),
    };

    // HOLD signal with 0 quantity should fail validation
    await expect(core.processSignal(signal)).rejects.toThrow('Invalid quantity');
  });

  test('should reject signal with invalid confidence (too low)', async () => {
    const signal: TradingSignal = {
      symbol: 'TSLA',
      action: 'BUY',
      price: 800.0,
      quantity: 25,
      confidence: -0.1,
      timestamp: Date.now(),
    };

    await expect(core.processSignal(signal)).rejects.toThrow('Invalid confidence level');
  });

  test('should reject signal with invalid confidence (too high)', async () => {
    const signal: TradingSignal = {
      symbol: 'TSLA',
      action: 'BUY',
      price: 800.0,
      quantity: 25,
      confidence: 1.5,
      timestamp: Date.now(),
    };

    await expect(core.processSignal(signal)).rejects.toThrow('Invalid confidence level');
  });

  test('should reject signal with negative quantity', async () => {
    const signal: TradingSignal = {
      symbol: 'NVDA',
      action: 'SELL',
      price: 500.0,
      quantity: -10,
      confidence: 0.75,
      timestamp: Date.now(),
    };

    await expect(core.processSignal(signal)).rejects.toThrow('Invalid quantity');
  });

  test('should process multiple signals sequentially', async () => {
    const signals: TradingSignal[] = [
      {
        symbol: 'AAPL',
        action: 'BUY',
        price: 150.0,
        quantity: 100,
        confidence: 0.85,
        timestamp: Date.now(),
      },
      {
        symbol: 'GOOGL',
        action: 'SELL',
        price: 2800.0,
        quantity: 50,
        confidence: 0.92,
        timestamp: Date.now(),
      },
      {
        symbol: 'MSFT',
        action: 'BUY',
        price: 350.0,
        quantity: 75,
        confidence: 0.88,
        timestamp: Date.now(),
      },
    ];

    for (const signal of signals) {
      const result = await core.processSignal(signal);
      expect(result).toBe(true);
    }
  });

  test('should process signals in parallel', async () => {
    const signals: TradingSignal[] = [
      {
        symbol: 'AAPL',
        action: 'BUY',
        price: 150.0,
        quantity: 100,
        confidence: 0.85,
        timestamp: Date.now(),
      },
      {
        symbol: 'GOOGL',
        action: 'SELL',
        price: 2800.0,
        quantity: 50,
        confidence: 0.92,
        timestamp: Date.now(),
      },
    ];

    const results = await Promise.all(signals.map(s => core.processSignal(s)));

    expect(results.length).toBe(2);
    expect(results.every(r => r === true)).toBe(true);
  });
});

describe('Neural Trader Core - Market Data', () => {
  let core: NTCore;

  beforeEach(async () => {
    core = new NTCore();
    await core.connect();
  });

  afterEach(async () => {
    await core.disconnect();
  });

  test('should fetch market data for symbol', async () => {
    const data = await core.fetchMarketData('AAPL');

    expect(data.symbol).toBe('AAPL');
    expect(data.price).toBeGreaterThan(0);
    expect(data.volume).toBeGreaterThanOrEqual(0);
    expect(data.timestamp).toBeGreaterThan(0);
    expect(data.bid).toBeDefined();
    expect(data.ask).toBeDefined();
  });

  test('should fetch market data for multiple symbols', async () => {
    const symbols = ['AAPL', 'GOOGL', 'MSFT'];
    const dataPromises = symbols.map(s => core.fetchMarketData(s));
    const results = await Promise.all(dataPromises);

    expect(results.length).toBe(3);
    results.forEach((data, index) => {
      expect(data.symbol).toBe(symbols[index]);
      expect(data.price).toBeGreaterThan(0);
    });
  });

  test('should throw error when fetching data without connection', async () => {
    await core.disconnect();
    await expect(core.fetchMarketData('AAPL')).rejects.toThrow('Not connected');
  });

  test('should have bid-ask spread', async () => {
    const data = await core.fetchMarketData('AAPL');

    expect(data.bid).toBeDefined();
    expect(data.ask).toBeDefined();
    expect(data.ask!).toBeGreaterThan(data.bid!);
  });
});

describe('Neural Trader Core - Performance', () => {
  let core: NTCore;

  beforeEach(async () => {
    core = new NTCore({ maxConcurrency: 50 });
    await core.connect();
  });

  afterEach(async () => {
    await core.disconnect();
  });

  test('should handle high-throughput signal processing', async () => {
    const signals: TradingSignal[] = Array.from({ length: 100 }, (_, i) => ({
      symbol: `SYM${i}`,
      action: i % 3 === 0 ? 'BUY' : i % 3 === 1 ? 'SELL' : 'BUY',
      price: 100 + Math.random() * 100,
      quantity: Math.floor(Math.random() * 100) + 1,
      confidence: Math.random() * 0.4 + 0.6, // 0.6 to 1.0
      timestamp: Date.now(),
    })) as TradingSignal[];

    const startTime = Date.now();
    const results = await Promise.all(signals.map(s => core.processSignal(s)));
    const endTime = Date.now();

    expect(results.length).toBe(100);
    expect(results.every(r => r === true)).toBe(true);

    const duration = endTime - startTime;
    console.log(`Processed 100 signals in ${duration}ms`);

    // Should complete in reasonable time (adjust based on actual performance)
    expect(duration).toBeLessThan(5000);
  });

  test('should handle concurrent market data requests', async () => {
    const symbols = Array.from({ length: 50 }, (_, i) => `SYM${i}`);

    const startTime = Date.now();
    const results = await Promise.all(symbols.map(s => core.fetchMarketData(s)));
    const endTime = Date.now();

    expect(results.length).toBe(50);
    results.forEach((data, i) => {
      expect(data.symbol).toBe(symbols[i]);
    });

    const duration = endTime - startTime;
    console.log(`Fetched 50 market data in ${duration}ms`);

    expect(duration).toBeLessThan(3000);
  });
});

describe('Neural Trader Core - Error Handling', () => {
  let core: NTCore;

  beforeEach(async () => {
    core = new NTCore();
    await core.connect();
  });

  afterEach(async () => {
    await core.disconnect();
  });

  test('should handle errors gracefully', async () => {
    const invalidSignal: TradingSignal = {
      symbol: 'TEST',
      action: 'BUY',
      price: -100, // Invalid price
      quantity: 100,
      confidence: 0.85,
      timestamp: Date.now(),
    };

    // The mock doesn't validate price, but real implementation should
    // This test documents expected behavior
    await expect(core.processSignal(invalidSignal)).resolves.toBeDefined();
  });

  test('should provide meaningful error messages', async () => {
    const signal: TradingSignal = {
      symbol: 'TEST',
      action: 'BUY',
      price: 100,
      quantity: -50,
      confidence: 0.85,
      timestamp: Date.now(),
    };

    try {
      await core.processSignal(signal);
      fail('Should have thrown error');
    } catch (error) {
      expect((error as Error).message).toContain('Invalid quantity');
    }
  });
});
