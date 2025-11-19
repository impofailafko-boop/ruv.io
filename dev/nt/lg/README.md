# @ruv.io/nt-logistics

> Logistics and supply chain optimization package for Neural Trader

[![Version](https://img.shields.io/npm/v/@ruv.io/nt-logistics.svg)](https://www.npmjs.com/package/@ruv.io/nt-logistics)
[![License](https://img.shields.io/npm/l/@ruv.io/nt-logistics.svg)](LICENSE)

---

## 📦 Overview

A comprehensive logistics management package providing:
- 🚚 Route optimization for delivery networks
- 📊 Inventory tracking and alerts
- 💰 Shipping cost calculation
- ⏱️ Delivery time estimation

**Status**: 🚧 In Development
**Dependencies**: None (standalone package)

---

## 🚀 Quick Start

### Installation

```bash
npm install @ruv.io/nt-logistics
# or
pnpm add @ruv.io/nt-logistics
# or
yarn add @ruv.io/nt-logistics
```

### Basic Usage

```typescript
import { LogisticsManager } from '@ruv.io/nt-logistics'

const logistics = new LogisticsManager({
  currency: 'USD',
  distanceUnit: 'km'
})

// Optimize delivery route
const route = logistics.optimizeRoute([
  { address: 'Warehouse', lat: 40.7128, lng: -74.0060 },
  { address: 'Customer A', lat: 40.7580, lng: -73.9855 },
  { address: 'Customer B', lat: 40.7489, lng: -73.9680 }
])

console.log('Total distance:', route.totalDistance, 'km')
console.log('Estimated cost: $' + route.cost)
```

---

## ✨ Features

### Route Optimization
Optimize delivery routes using nearest neighbor algorithm:
```typescript
const optimizedRoute = logistics.optimizeRoute(waypoints)
```

### Inventory Management
Track inventory levels and get alerts:
```typescript
const status = logistics.trackInventory(items)
console.log('Alerts:', status.alerts)
console.log('Recommendations:', status.recommendations)
```

### Cost Calculation
Calculate detailed shipping costs:
```typescript
const costs = logistics.calculateCosts(shipment)
console.log('Total:', costs.total)
console.log('Breakdown:', costs.breakdown)
```

### Delivery Estimation
Estimate delivery times:
```typescript
const estimate = logistics.estimateDelivery(origin, destination)
console.log('Estimated days:', estimate.estimatedDays)
```

---

## 📖 API Documentation

### `LogisticsManager`

Main class for logistics operations.

#### Constructor

```typescript
new LogisticsManager(config?: LogisticsConfig)
```

**Config Options:**
- `currency?: string` - Currency code (default: 'USD')
- `distanceUnit?: 'km' | 'miles'` - Distance unit (default: 'km')
- `weightUnit?: 'kg' | 'lbs'` - Weight unit (default: 'kg')

#### Methods

##### `optimizeRoute(waypoints: Location[]): OptimizedRoute`

Optimize delivery route.

**Returns:**
- `waypoints` - Optimized order of locations
- `totalDistance` - Total distance in configured unit
- `estimatedTime` - Estimated time in hours
- `cost` - Estimated cost

##### `trackInventory(items: InventoryItem[]): InventoryStatus`

Track inventory and generate alerts.

**Returns:**
- `items` - All items
- `alerts` - Array of alerts (low-stock, out-of-stock, overstock)
- `recommendations` - Suggested actions

##### `calculateCosts(shipment: Shipment): CostBreakdown`

Calculate shipping costs.

**Returns:**
- `total` - Total cost
- `breakdown` - Detailed cost items
- `baseCost`, `distanceCost`, `weightCost`, `volumeCost`, `additionalFees`

##### `estimateDelivery(origin: Location, destination: Location): DeliveryEstimate`

Estimate delivery time.

**Returns:**
- `estimatedDays` - Number of days
- `estimatedDate` - Estimated delivery date
- `confidence` - Confidence score (0-1)

---

## 💡 Examples

See the `examples/` directory for more examples:
- `basic.ts` - Basic usage
- `advanced.ts` - Advanced features (coming soon)

Run examples:
```bash
npx ts-node examples/basic.ts
```

---

## 🧪 Development

### Setup

```bash
# Install dependencies
pnpm install

# Build
pnpm build

# Run tests
pnpm test

# Watch mode
pnpm dev
```

### Testing

```bash
# Run all tests
pnpm test

# Watch mode
pnpm test:watch

# Coverage
pnpm test:coverage
```

---

## 📝 Documentation

- [SPARC Specification](SPARC.md) - Complete design specification
- [API Documentation](docs/API.md) - Detailed API reference (coming soon)

---

## 🗺️ Roadmap

- [x] Basic route optimization
- [x] Inventory tracking
- [x] Cost calculation
- [x] Delivery estimation
- [ ] Advanced route optimization (2-opt, genetic algorithm)
- [ ] Real-time tracking integration
- [ ] Multi-carrier support
- [ ] Warehouse management
- [ ] Analytics and reporting

---

## 📄 License

MIT © rUv

---

## 🤝 Contributing

This is a development package. For contributions, see the main [ruv.io repository](https://github.com/ruvnet/ruv.io).

---

**Created**: 2025-11-19
**Status**: 🚧 Development
**Part of**: Neural Trader Suite
