/**
 * Basic usage example for @ruv.io/nt-logistics
 */

import { LogisticsManager } from '../src'

// Create a logistics manager
const logistics = new LogisticsManager({
  currency: 'USD',
  distanceUnit: 'km'
})

// Example 1: Optimize delivery route
console.log('=== Route Optimization ===')
const waypoints = [
  { address: 'Warehouse', lat: 40.7128, lng: -74.0060 },
  { address: 'Customer A', lat: 40.7580, lng: -73.9855 },
  { address: 'Customer B', lat: 40.7489, lng: -73.9680 },
  { address: 'Customer C', lat: 40.7614, lng: -73.9776 }
]

const optimizedRoute = logistics.optimizeRoute(waypoints)
console.log('Optimized waypoints:', optimizedRoute.waypoints.map(w => w.address))
console.log('Total distance:', optimizedRoute.totalDistance.toFixed(2), 'km')
console.log('Estimated time:', optimizedRoute.estimatedTime.toFixed(2), 'hours')
console.log('Cost:', '$' + optimizedRoute.cost.toFixed(2))
console.log()

// Example 2: Track inventory
console.log('=== Inventory Tracking ===')
const inventory = [
  { id: '1', name: 'Product A', quantity: 5, unit: 'boxes', minStock: 10 },
  { id: '2', name: 'Product B', quantity: 50, unit: 'units', minStock: 20 },
  { id: '3', name: 'Product C', quantity: 0, unit: 'pallets', minStock: 5 }
]

const inventoryStatus = logistics.trackInventory(inventory)
console.log('Alerts:', inventoryStatus.alerts.length)
inventoryStatus.alerts.forEach(alert => {
  console.log(`- [${alert.severity.toUpperCase()}] ${alert.message}`)
})
console.log('Recommendations:', inventoryStatus.recommendations)
console.log()

// Example 3: Calculate shipping costs
console.log('=== Shipping Costs ===')
const shipment = {
  id: 'SHIP-001',
  origin: { address: 'Warehouse', lat: 40.7128, lng: -74.0060 },
  destination: { address: 'Customer', lat: 40.7580, lng: -73.9855 },
  weight: 150, // kg
  volume: 2.5, // cubic meters
  items: []
}

const costs = logistics.calculateCosts(shipment)
console.log('Cost Breakdown:')
costs.breakdown.forEach(item => {
  console.log(`- ${item.name}: $${item.amount.toFixed(2)}`, item.description ? `(${item.description})` : '')
})
console.log('Total Cost: $' + costs.total.toFixed(2))
console.log()

// Example 4: Estimate delivery
console.log('=== Delivery Estimation ===')
const deliveryEstimate = logistics.estimateDelivery(shipment.origin, shipment.destination)
console.log('Estimated delivery:', deliveryEstimate.estimatedDays, 'days')
console.log('Estimated date:', deliveryEstimate.estimatedDate.toLocaleDateString())
console.log('Confidence:', (deliveryEstimate.confidence * 100).toFixed(0) + '%')
