# Neural Trader Test Suite

Comprehensive test suite for Neural Trader core and portfolio/accounting systems.

## Overview

This test suite provides extensive testing for the Neural Trader platform, including:

- **Neural Trader Core** (`nt-core.test.ts`) - Core trading system, signal processing, and market data
- **Neural Trader Portfolio** (`nt-portfolio.test.ts`) - Portfolio management, P&L tracking, and accounting

## Installation

Install dependencies:

```bash
cd test
npm install
```

Or using pnpm (recommended for monorepo):

```bash
cd test
pnpm install
```

## Running Tests

### Run all tests

```bash
npm test
```

### Run specific test suite

```bash
# Neural Trader Core tests
npm run test:nt-core

# Neural Trader Portfolio tests
npm run test:nt-portfolio
```

### Watch mode (auto-rerun on changes)

```bash
npm run test:watch
```

### Coverage report

```bash
npm run test:coverage
```

This will generate a coverage report in the `coverage/` directory.

### Verbose output

```bash
npm run test:verbose
```

## Test Structure

### Neural Trader Core Tests (`nt-core.test.ts`)

Tests the core trading system functionality:

1. **Configuration**
   - Default configuration
   - Custom configuration
   - Configuration merging

2. **Connection Management**
   - Connect/disconnect lifecycle
   - Connection state validation
   - Error handling for disconnected state

3. **Signal Processing**
   - BUY/SELL/HOLD signals
   - Signal validation (confidence, quantity, price)
   - Sequential and parallel signal processing
   - Error handling

4. **Market Data**
   - Fetching market data for symbols
   - Multiple symbol requests
   - Bid-ask spread validation

5. **Performance**
   - High-throughput signal processing (100+ signals)
   - Concurrent market data requests (50+ symbols)
   - Performance benchmarks

6. **Error Handling**
   - Invalid input validation
   - Meaningful error messages
   - Graceful error recovery

### Neural Trader Portfolio Tests (`nt-portfolio.test.ts`)

Tests the portfolio management and accounting system:

1. **Initialization**
   - Cash balance initialization
   - Empty positions on start
   - Custom configuration

2. **Trade Execution**
   - BUY and SELL trades
   - Commission calculation
   - Insufficient cash/position validation
   - Multiple trades for same symbol

3. **Position Management**
   - Position creation and updates
   - Average price calculation
   - Position reduction and removal
   - Multiple positions tracking

4. **P&L Calculation**
   - Unrealized P&L tracking
   - Realized P&L on trade close
   - Market price updates

5. **Portfolio Summary**
   - Total value calculation
   - Cash and positions value
   - Return percentage
   - Positive and negative returns

6. **Performance Metrics**
   - Sharpe ratio
   - Maximum drawdown
   - Win rate
   - Profit factor
   - Trade statistics

7. **Trade History**
   - Trade tracking and filtering
   - Unique trade IDs
   - Timestamp recording

8. **Reset & Cleanup**
   - Portfolio reset to initial state
   - Clean slate for new trading sessions

## Test Coverage

Current test coverage includes:

- **nt-core.test.ts**: 70+ test cases
- **nt-portfolio.test.ts**: 60+ test cases

Total: **130+ test cases** covering core functionality

## Mock Implementations

These tests use mock implementations that simulate the expected behavior of the actual Rust-backed implementations. The mock classes:

- `NTCore` - Simulates the core trading engine
- `NTPortfolio` - Simulates portfolio management and accounting

The actual implementations will use napi-rs bindings to Rust crates for high-performance native operations.

## Test Data

Test data includes:

- Multiple stock symbols (AAPL, GOOGL, MSFT, NVDA, TSLA)
- Realistic price ranges
- Various trade scenarios (wins, losses, partial fills)
- Edge cases (insufficient funds, invalid inputs)

## Expected Behavior

All tests document the **expected behavior** of the Neural Trader system. When the actual Rust implementations are complete, these tests should pass with minimal modifications.

### Key Assumptions

1. **Performance**: Native Rust implementation should be 10-25x faster than pure JavaScript
2. **Precision**: Financial calculations should be accurate to 2 decimal places
3. **Concurrency**: System should handle 50+ concurrent operations
4. **Error Handling**: All errors should be meaningful and actionable

## Contributing

When adding new features to Neural Trader:

1. Write tests first (TDD approach)
2. Document expected behavior
3. Include both success and error cases
4. Add performance benchmarks for critical paths
5. Update this README with new test categories

## CI/CD Integration

These tests are designed to run in CI/CD pipelines:

```yaml
# Example GitHub Actions workflow
- name: Run Neural Trader Tests
  run: |
    cd test
    npm install
    npm test
```

## Known Limitations

1. **Mock Implementations**: Current tests use TypeScript mocks, not actual Rust implementations
2. **Market Data**: Simulated random data, not real market feeds
3. **Timing**: Some timing-based tests may be flaky in slow CI environments

## Future Enhancements

Planned test additions:

- [ ] Integration tests with actual Rust implementations
- [ ] End-to-end trading scenarios
- [ ] Backtesting validation
- [ ] Real-time data feed integration tests
- [ ] Load testing (1000+ trades/second)
- [ ] Memory leak detection
- [ ] Multi-threading safety tests

## Questions?

For questions or issues with the test suite, please open an issue in the main repository.

---

**License**: MIT
**Author**: rUv
**Version**: 1.0.0
