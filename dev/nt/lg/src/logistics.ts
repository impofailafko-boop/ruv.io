/**
 * Main LogisticsManager class
 */

import type {
  Location,
  OptimizedRoute,
  InventoryItem,
  InventoryStatus,
  Shipment,
  CostBreakdown,
  LogisticsConfig,
  DeliveryEstimate,
  InventoryAlert
} from './types'

export class LogisticsManager {
  private config: LogisticsConfig

  constructor(config: LogisticsConfig = {}) {
    this.config = {
      currency: 'USD',
      distanceUnit: 'km',
      weightUnit: 'kg',
      ...config
    }
  }

  /**
   * Optimize delivery route using nearest neighbor algorithm
   * @param waypoints - Array of locations to visit
   * @returns Optimized route with distance and cost
   */
  optimizeRoute(waypoints: Location[]): OptimizedRoute {
    if (waypoints.length === 0) {
      throw new Error('No waypoints provided')
    }

    if (waypoints.length === 1) {
      return {
        waypoints,
        totalDistance: 0,
        estimatedTime: 0,
        cost: 0
      }
    }

    // Simple nearest neighbor algorithm
    // TODO: Implement more sophisticated optimization (2-opt, genetic algorithm)
    const optimized: Location[] = []
    const remaining = [...waypoints]

    // Start with first waypoint
    let current = remaining.shift()!
    optimized.push(current)

    // Find nearest neighbor for each step
    while (remaining.length > 0) {
      let nearest = remaining[0]
      let minDistance = this.calculateDistance(current, nearest)

      for (let i = 1; i < remaining.length; i++) {
        const distance = this.calculateDistance(current, remaining[i])
        if (distance < minDistance) {
          minDistance = distance
          nearest = remaining[i]
        }
      }

      optimized.push(nearest)
      current = nearest
      remaining.splice(remaining.indexOf(nearest), 1)
    }

    // Calculate total metrics
    const totalDistance = this.calculateTotalDistance(optimized)
    const estimatedTime = this.estimateTime(totalDistance)
    const cost = this.calculateRouteCost(totalDistance)

    return {
      waypoints: optimized,
      totalDistance,
      estimatedTime,
      cost
    }
  }

  /**
   * Track inventory levels and generate alerts
   * @param items - Array of inventory items
   * @returns Inventory status with alerts and recommendations
   */
  trackInventory(items: InventoryItem[]): InventoryStatus {
    const alerts: InventoryAlert[] = []
    const recommendations: string[] = []

    for (const item of items) {
      // Check for low stock
      if (item.minStock && item.quantity <= item.minStock) {
        const severity = item.quantity === 0 ? 'high' : 'medium'
        alerts.push({
          itemId: item.id,
          itemName: item.name,
          type: item.quantity === 0 ? 'out-of-stock' : 'low-stock',
          severity,
          message: `${item.name} is ${item.quantity === 0 ? 'out of stock' : 'running low'}: ${item.quantity} ${item.unit}`
        })

        if (item.quantity <= item.minStock) {
          recommendations.push(`Reorder ${item.name}`)
        }
      }

      // Check for overstock
      if (item.maxStock && item.quantity > item.maxStock) {
        alerts.push({
          itemId: item.id,
          itemName: item.name,
          type: 'overstock',
          severity: 'low',
          message: `${item.name} is overstocked: ${item.quantity} ${item.unit} (max: ${item.maxStock})`
        })
      }
    }

    return {
      items,
      alerts,
      recommendations
    }
  }

  /**
   * Calculate shipping costs for a shipment
   * @param shipment - Shipment details
   * @returns Detailed cost breakdown
   */
  calculateCosts(shipment: Shipment): CostBreakdown {
    const distance = this.calculateDistance(shipment.origin, shipment.destination)

    // Base cost (fixed)
    const baseCost = 10

    // Distance-based cost ($0.5 per km)
    const distanceCost = distance * 0.5

    // Weight-based cost ($0.1 per kg)
    const weightCost = shipment.weight * 0.1

    // Volume-based cost ($0.05 per cubic meter)
    const volumeCost = shipment.volume * 0.05

    // Additional fees (fuel surcharge, handling, etc.)
    const additionalFees = (baseCost + distanceCost) * 0.15 // 15% surcharge

    const total = baseCost + distanceCost + weightCost + volumeCost + additionalFees

    return {
      baseCost,
      distanceCost,
      weightCost,
      volumeCost,
      additionalFees,
      total,
      breakdown: [
        { name: 'Base Cost', amount: baseCost },
        { name: 'Distance Cost', amount: distanceCost, description: `${distance.toFixed(2)} ${this.config.distanceUnit}` },
        { name: 'Weight Cost', amount: weightCost, description: `${shipment.weight} ${this.config.weightUnit}` },
        { name: 'Volume Cost', amount: volumeCost, description: `${shipment.volume} m³` },
        { name: 'Additional Fees', amount: additionalFees, description: 'Fuel surcharge and handling' }
      ]
    }
  }

  /**
   * Estimate delivery time
   * @param origin - Starting location
   * @param destination - End location
   * @returns Delivery estimate
   */
  estimateDelivery(origin: Location, destination: Location): DeliveryEstimate {
    const distance = this.calculateDistance(origin, destination)

    // Assume average speed of 60 km/h
    const travelHours = distance / 60

    // Add processing time (8 hours)
    const totalHours = travelHours + 8

    // Convert to days (assuming 8 hour workday)
    const estimatedDays = Math.ceil(totalHours / 8)

    const estimatedDate = new Date()
    estimatedDate.setDate(estimatedDate.getDate() + estimatedDays)

    return {
      origin,
      destination,
      estimatedDays,
      estimatedDate,
      confidence: 0.85, // 85% confidence
      factors: ['Distance', 'Processing time', 'Standard delivery route']
    }
  }

  // ========================================================================
  // Private Helper Methods
  // ========================================================================

  private calculateDistance(a: Location, b: Location): number {
    // Haversine formula for calculating distance between two lat/lng points
    const R = this.config.distanceUnit === 'km' ? 6371 : 3959 // Earth radius in km or miles
    const dLat = this.toRadians(b.lat - a.lat)
    const dLng = this.toRadians(b.lng - a.lng)

    const lat1 = this.toRadians(a.lat)
    const lat2 = this.toRadians(b.lat)

    const x = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.sin(dLng / 2) * Math.sin(dLng / 2) *
              Math.cos(lat1) * Math.cos(lat2)

    const c = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))

    return R * c
  }

  private calculateTotalDistance(waypoints: Location[]): number {
    let total = 0
    for (let i = 0; i < waypoints.length - 1; i++) {
      total += this.calculateDistance(waypoints[i], waypoints[i + 1])
    }
    return total
  }

  private estimateTime(distance: number): number {
    // Assume average speed of 60 km/h or 37 mph
    const avgSpeed = this.config.distanceUnit === 'km' ? 60 : 37
    return distance / avgSpeed
  }

  private calculateRouteCost(distance: number): number {
    // Simple cost model: $0.5 per km or mile
    return distance * 0.5
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180)
  }
}
