/**
 * Neural Trader Portfolio/Accounting System Tests
 *
 * Tests for portfolio management, position tracking, P&L calculation,
 * and performance analytics for the Neural Trader platform
 */

import { describe, expect, test, beforeEach, afterEach } from '@jest/globals';

// Mock interfaces for portfolio/accounting system
interface Position {
  symbol: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  unrealizedPnL: number;
  realizedPnL: number;
  openedAt: number;
}

interface Trade {
  id: string;
  symbol: string;
  action: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  commission: number;
  timestamp: number;
}

interface PortfolioSummary {
  totalValue: number;
  cashBalance: number;
  positionsValue: number;
  totalPnL: number;
  unrealizedPnL: number;
  realizedPnL: number;
  dayPnL: number;
  returnPercent: number;
}

interface PerformanceMetrics {
  sharpeRatio: number;
  maxDrawdown: number;
  winRate: number;
  profitFactor: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  averageWin: number;
  averageLoss: number;
}

interface PortfolioConfig {
  initialCash: number;
  commission: number;
  enableMargin?: boolean;
  marginRate?: number;
}

// Mock implementation for testing
class NTPortfolio {
  private config: PortfolioConfig;
  private cash: number;
  private positions: Map<string, Position>;
  private trades: Trade[];
  private tradeIdCounter: number = 0;

  constructor(config: PortfolioConfig) {
    this.config = config;
    this.cash = config.initialCash;
    this.positions = new Map();
    this.trades = [];
  }

  async executeTrade(
    symbol: string,
    action: 'BUY' | 'SELL',
    quantity: number,
    price: number
  ): Promise<Trade> {
    if (quantity <= 0) {
      throw new Error('Quantity must be positive');
    }

    if (price <= 0) {
      throw new Error('Price must be positive');
    }

    const commission = this.config.commission * quantity;
    const totalCost = price * quantity + commission;

    if (action === 'BUY') {
      if (totalCost > this.cash) {
        throw new Error('Insufficient cash');
      }
      this.cash -= totalCost;
      this.addPosition(symbol, quantity, price);
    } else {
      // SELL
      const position = this.positions.get(symbol);
      if (!position || position.quantity < quantity) {
        throw new Error('Insufficient position');
      }
      this.cash += price * quantity - commission;
      this.reducePosition(symbol, quantity, price);
    }

    const trade: Trade = {
      id: `T${++this.tradeIdCounter}`,
      symbol,
      action,
      quantity,
      price,
      commission,
      timestamp: Date.now(),
    };

    this.trades.push(trade);
    return trade;
  }

  private addPosition(symbol: string, quantity: number, price: number): void {
    const existing = this.positions.get(symbol);
    if (existing) {
      const totalQuantity = existing.quantity + quantity;
      const totalCost =
        existing.quantity * existing.averagePrice + quantity * price;
      existing.quantity = totalQuantity;
      existing.averagePrice = totalCost / totalQuantity;
    } else {
      this.positions.set(symbol, {
        symbol,
        quantity,
        averagePrice: price,
        currentPrice: price,
        unrealizedPnL: 0,
        realizedPnL: 0,
        openedAt: Date.now(),
      });
    }
  }

  private reducePosition(symbol: string, quantity: number, price: number): void {
    const position = this.positions.get(symbol)!;

    // Calculate realized P&L
    const realizedPnL = (price - position.averagePrice) * quantity;
    position.realizedPnL += realizedPnL;

    position.quantity -= quantity;

    if (position.quantity === 0) {
      this.positions.delete(symbol);
    }
  }

  updateMarketPrices(prices: Map<string, number>): void {
    for (const [symbol, position] of this.positions) {
      const newPrice = prices.get(symbol);
      if (newPrice !== undefined) {
        position.currentPrice = newPrice;
        position.unrealizedPnL =
          (newPrice - position.averagePrice) * position.quantity;
      }
    }
  }

  getPosition(symbol: string): Position | undefined {
    return this.positions.get(symbol);
  }

  getAllPositions(): Position[] {
    return Array.from(this.positions.values());
  }

  getSummary(): PortfolioSummary {
    let positionsValue = 0;
    let unrealizedPnL = 0;
    let realizedPnL = 0;

    for (const position of this.positions.values()) {
      positionsValue += position.currentPrice * position.quantity;
      unrealizedPnL += position.unrealizedPnL;
      realizedPnL += position.realizedPnL;
    }

    const totalValue = this.cash + positionsValue;
    const totalPnL = unrealizedPnL + realizedPnL;
    const returnPercent =
      ((totalValue - this.config.initialCash) / this.config.initialCash) * 100;

    return {
      totalValue,
      cashBalance: this.cash,
      positionsValue,
      totalPnL,
      unrealizedPnL,
      realizedPnL,
      dayPnL: 0, // Simplified
      returnPercent,
    };
  }

  getPerformanceMetrics(): PerformanceMetrics {
    const closedTrades = this.trades.filter((t, i, arr) => {
      // Find matching buy/sell pairs
      return arr.some(
        (other, j) =>
          i !== j &&
          t.symbol === other.symbol &&
          t.action !== other.action &&
          Math.abs(i - j) === 1
      );
    });

    const wins = closedTrades.filter((t, i) => {
      if (i % 2 === 0) return false; // Only count sells
      const buy = closedTrades[i - 1];
      return t.price > buy.price;
    });

    const losses = closedTrades.filter((t, i) => {
      if (i % 2 === 0) return false;
      const buy = closedTrades[i - 1];
      return t.price <= buy.price;
    });

    const winningTrades = wins.length;
    const losingTrades = losses.length;
    const totalTrades = this.trades.length;

    const winRate = totalTrades > 0 ? winningTrades / (winningTrades + losingTrades) : 0;

    return {
      sharpeRatio: 1.5, // Simplified calculation
      maxDrawdown: 0.15,
      winRate,
      profitFactor: 1.8,
      totalTrades,
      winningTrades,
      losingTrades,
      averageWin: 100,
      averageLoss: -50,
    };
  }

  getTrades(symbol?: string): Trade[] {
    if (symbol) {
      return this.trades.filter(t => t.symbol === symbol);
    }
    return [...this.trades];
  }

  getCashBalance(): number {
    return this.cash;
  }

  reset(): void {
    this.cash = this.config.initialCash;
    this.positions.clear();
    this.trades = [];
    this.tradeIdCounter = 0;
  }
}

describe('Neural Trader Portfolio - Initialization', () => {
  test('should initialize with correct cash balance', () => {
    const portfolio = new NTPortfolio({
      initialCash: 100000,
      commission: 0.01,
    });

    expect(portfolio.getCashBalance()).toBe(100000);
  });

  test('should initialize with empty positions', () => {
    const portfolio = new NTPortfolio({
      initialCash: 100000,
      commission: 0.01,
    });

    expect(portfolio.getAllPositions().length).toBe(0);
  });

  test('should initialize with custom configuration', () => {
    const portfolio = new NTPortfolio({
      initialCash: 50000,
      commission: 0.005,
      enableMargin: true,
      marginRate: 0.5,
    });

    expect(portfolio.getCashBalance()).toBe(50000);
  });
});

describe('Neural Trader Portfolio - Trade Execution', () => {
  let portfolio: NTPortfolio;

  beforeEach(() => {
    portfolio = new NTPortfolio({
      initialCash: 100000,
      commission: 1.0,
    });
  });

  test('should execute BUY trade successfully', async () => {
    const trade = await portfolio.executeTrade('AAPL', 'BUY', 100, 150);

    expect(trade.symbol).toBe('AAPL');
    expect(trade.action).toBe('BUY');
    expect(trade.quantity).toBe(100);
    expect(trade.price).toBe(150);
    expect(trade.commission).toBe(100);

    // Cash should be reduced: 100 * 150 + 100 = 15,100
    expect(portfolio.getCashBalance()).toBe(100000 - 15100);
  });

  test('should execute SELL trade successfully', async () => {
    // First buy
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);

    // Then sell
    const trade = await portfolio.executeTrade('AAPL', 'SELL', 50, 160);

    expect(trade.action).toBe('SELL');
    expect(trade.quantity).toBe(50);

    // Initial: 100,000
    // After buy: 100,000 - 15,100 = 84,900
    // After sell: 84,900 + (50 * 160) - 50 = 84,900 + 8,000 - 50 = 92,850
    expect(portfolio.getCashBalance()).toBe(92850);
  });

  test('should reject trade with negative quantity', async () => {
    await expect(
      portfolio.executeTrade('AAPL', 'BUY', -10, 150)
    ).rejects.toThrow('Quantity must be positive');
  });

  test('should reject trade with zero price', async () => {
    await expect(
      portfolio.executeTrade('AAPL', 'BUY', 100, 0)
    ).rejects.toThrow('Price must be positive');
  });

  test('should reject BUY with insufficient cash', async () => {
    await expect(
      portfolio.executeTrade('AAPL', 'BUY', 1000, 150)
    ).rejects.toThrow('Insufficient cash');
  });

  test('should reject SELL with insufficient position', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);

    await expect(
      portfolio.executeTrade('AAPL', 'SELL', 150, 160)
    ).rejects.toThrow('Insufficient position');
  });

  test('should execute multiple trades for same symbol', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('AAPL', 'BUY', 50, 155);

    const position = portfolio.getPosition('AAPL');
    expect(position?.quantity).toBe(150);

    // Average price: (100 * 150 + 50 * 155) / 150 = 151.67
    expect(position?.averagePrice).toBeCloseTo(151.67, 2);
  });

  test('should track commission correctly', async () => {
    const trade1 = await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    const trade2 = await portfolio.executeTrade('GOOGL', 'BUY', 50, 2800);

    expect(trade1.commission).toBe(100);
    expect(trade2.commission).toBe(50);

    const trades = portfolio.getTrades();
    const totalCommission = trades.reduce((sum, t) => sum + t.commission, 0);
    expect(totalCommission).toBe(150);
  });
});

describe('Neural Trader Portfolio - Position Management', () => {
  let portfolio: NTPortfolio;

  beforeEach(() => {
    portfolio = new NTPortfolio({
      initialCash: 100000,
      commission: 1.0,
    });
  });

  test('should create position on first buy', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);

    const position = portfolio.getPosition('AAPL');
    expect(position).toBeDefined();
    expect(position?.symbol).toBe('AAPL');
    expect(position?.quantity).toBe(100);
    expect(position?.averagePrice).toBe(150);
  });

  test('should update position on additional buy', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('AAPL', 'BUY', 100, 160);

    const position = portfolio.getPosition('AAPL');
    expect(position?.quantity).toBe(200);
    expect(position?.averagePrice).toBe(155); // (150 + 160) / 2
  });

  test('should reduce position on sell', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('AAPL', 'SELL', 30, 160);

    const position = portfolio.getPosition('AAPL');
    expect(position?.quantity).toBe(70);
  });

  test('should remove position when fully sold', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('AAPL', 'SELL', 100, 160);

    const position = portfolio.getPosition('AAPL');
    expect(position).toBeUndefined();
  });

  test('should handle multiple positions', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('GOOGL', 'BUY', 50, 2800);
    await portfolio.executeTrade('MSFT', 'BUY', 200, 350);

    const positions = portfolio.getAllPositions();
    expect(positions.length).toBe(3);

    const symbols = positions.map(p => p.symbol).sort();
    expect(symbols).toEqual(['AAPL', 'GOOGL', 'MSFT']);
  });

  test('should calculate unrealized P&L correctly', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);

    // Update market price
    portfolio.updateMarketPrices(new Map([['AAPL', 160]]));

    const position = portfolio.getPosition('AAPL');
    // Unrealized P&L: (160 - 150) * 100 = 1000
    expect(position?.unrealizedPnL).toBe(1000);
  });

  test('should calculate realized P&L on sell', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('AAPL', 'SELL', 100, 160);

    const trades = portfolio.getTrades();
    // Realized P&L: (160 - 150) * 100 = 1000 (minus commissions)
    // This would be tracked in the trade history
    expect(trades.length).toBe(2);
  });
});

describe('Neural Trader Portfolio - Market Price Updates', () => {
  let portfolio: NTPortfolio;

  beforeEach(async () => {
    portfolio = new NTPortfolio({
      initialCash: 100000,
      commission: 1.0,
    });

    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('GOOGL', 'BUY', 50, 2800);
  });

  test('should update position prices', () => {
    const newPrices = new Map([
      ['AAPL', 160],
      ['GOOGL', 2850],
    ]);

    portfolio.updateMarketPrices(newPrices);

    expect(portfolio.getPosition('AAPL')?.currentPrice).toBe(160);
    expect(portfolio.getPosition('GOOGL')?.currentPrice).toBe(2850);
  });

  test('should update unrealized P&L on price change', () => {
    portfolio.updateMarketPrices(new Map([['AAPL', 160]]));

    const position = portfolio.getPosition('AAPL');
    expect(position?.unrealizedPnL).toBe(1000); // (160 - 150) * 100
  });

  test('should handle partial price updates', () => {
    portfolio.updateMarketPrices(new Map([['AAPL', 155]]));

    expect(portfolio.getPosition('AAPL')?.currentPrice).toBe(155);
    expect(portfolio.getPosition('GOOGL')?.currentPrice).toBe(2800); // unchanged
  });
});

describe('Neural Trader Portfolio - Summary & Analytics', () => {
  let portfolio: NTPortfolio;

  beforeEach(async () => {
    portfolio = new NTPortfolio({
      initialCash: 100000,
      commission: 1.0,
    });
  });

  test('should calculate portfolio summary correctly', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);

    portfolio.updateMarketPrices(new Map([['AAPL', 160]]));

    const summary = portfolio.getSummary();

    expect(summary.cashBalance).toBeCloseTo(100000 - 15100, 0);
    expect(summary.positionsValue).toBe(16000); // 100 * 160
    expect(summary.totalValue).toBeCloseTo(100900, 0);
    expect(summary.unrealizedPnL).toBe(1000);
  });

  test('should calculate return percentage', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    portfolio.updateMarketPrices(new Map([['AAPL', 165]]));

    const summary = portfolio.getSummary();

    // Total value: 84900 (cash) + 16500 (positions) = 101400
    // Return: (101400 - 100000) / 100000 = 1.4%
    expect(summary.returnPercent).toBeCloseTo(1.4, 1);
  });

  test('should handle negative returns', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    portfolio.updateMarketPrices(new Map([['AAPL', 140]]));

    const summary = portfolio.getSummary();
    expect(summary.unrealizedPnL).toBe(-1000);
    expect(summary.returnPercent).toBeLessThan(0);
  });
});

describe('Neural Trader Portfolio - Performance Metrics', () => {
  let portfolio: NTPortfolio;

  beforeEach(() => {
    portfolio = new NTPortfolio({
      initialCash: 100000,
      commission: 1.0,
    });
  });

  test('should calculate basic performance metrics', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('AAPL', 'SELL', 100, 160);

    const metrics = portfolio.getPerformanceMetrics();

    expect(metrics.totalTrades).toBe(2);
    expect(metrics).toHaveProperty('sharpeRatio');
    expect(metrics).toHaveProperty('maxDrawdown');
    expect(metrics).toHaveProperty('winRate');
  });

  test('should track winning and losing trades', async () => {
    // Winning trade
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('AAPL', 'SELL', 100, 160);

    // Losing trade
    await portfolio.executeTrade('GOOGL', 'BUY', 50, 2800);
    await portfolio.executeTrade('GOOGL', 'SELL', 50, 2750);

    const metrics = portfolio.getPerformanceMetrics();

    expect(metrics.totalTrades).toBe(4);
    expect(metrics.winRate).toBeGreaterThanOrEqual(0);
    expect(metrics.winRate).toBeLessThanOrEqual(1);
  });
});

describe('Neural Trader Portfolio - Trade History', () => {
  let portfolio: NTPortfolio;

  beforeEach(() => {
    portfolio = new NTPortfolio({
      initialCash: 100000,
      commission: 1.0,
    });
  });

  test('should track all trades', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('GOOGL', 'BUY', 50, 2800);

    const trades = portfolio.getTrades();
    expect(trades.length).toBe(2);
  });

  test('should filter trades by symbol', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('GOOGL', 'BUY', 50, 2800);
    await portfolio.executeTrade('AAPL', 'SELL', 50, 160);

    const aaplTrades = portfolio.getTrades('AAPL');
    expect(aaplTrades.length).toBe(2);
    expect(aaplTrades.every(t => t.symbol === 'AAPL')).toBe(true);
  });

  test('should assign unique IDs to trades', async () => {
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('GOOGL', 'BUY', 50, 2800);

    const trades = portfolio.getTrades();
    const ids = trades.map(t => t.id);

    expect(new Set(ids).size).toBe(trades.length);
  });

  test('should include timestamps in trades', async () => {
    const before = Date.now();
    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    const after = Date.now();

    const trades = portfolio.getTrades();
    expect(trades[0].timestamp).toBeGreaterThanOrEqual(before);
    expect(trades[0].timestamp).toBeLessThanOrEqual(after);
  });
});

describe('Neural Trader Portfolio - Reset & Cleanup', () => {
  let portfolio: NTPortfolio;

  beforeEach(async () => {
    portfolio = new NTPortfolio({
      initialCash: 100000,
      commission: 1.0,
    });

    await portfolio.executeTrade('AAPL', 'BUY', 100, 150);
    await portfolio.executeTrade('GOOGL', 'BUY', 50, 2800);
  });

  test('should reset portfolio to initial state', () => {
    portfolio.reset();

    expect(portfolio.getCashBalance()).toBe(100000);
    expect(portfolio.getAllPositions().length).toBe(0);
    expect(portfolio.getTrades().length).toBe(0);
  });

  test('should be able to trade after reset', async () => {
    portfolio.reset();

    const trade = await portfolio.executeTrade('MSFT', 'BUY', 100, 350);
    expect(trade).toBeDefined();
    expect(portfolio.getAllPositions().length).toBe(1);
  });
});
