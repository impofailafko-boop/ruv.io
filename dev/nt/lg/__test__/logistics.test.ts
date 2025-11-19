/**
 * Tests for LogisticsManager
 */

import { LogisticsManager } from '../src/logistics'
import type { Location, InventoryItem, Shipment } from '../src/types'

describe('LogisticsManager', () => {
  let manager: LogisticsManager

  beforeEach(() => {
    manager = new LogisticsManager()
  })

  describe('optimizeRoute', () => {
    it('should return empty route for no waypoints', () => {
      expect(() => manager.optimizeRoute([])).toThrow('No waypoints provided')
    })

    it('should return single waypoint unchanged', () => {
      const waypoints: Location[] = [
        { address: 'A', lat: 0, lng: 0 }
      ]

      const result = manager.optimizeRoute(waypoints)

      expect(result.waypoints).toEqual(waypoints)
      expect(result.totalDistance).toBe(0)
      expect(result.estimatedTime).toBe(0)
      expect(result.cost).toBe(0)
    })

    it('should optimize simple 3-point route', () => {
      const waypoints: Location[] = [
        { address: 'A', lat: 0, lng: 0 },
        { address: 'B', lat: 1, lng: 1 },
        { address: 'C', lat: 2, lng: 0 }
      ]

      const result = manager.optimizeRoute(waypoints)

      expect(result.waypoints.length).toBe(3)
      expect(result.totalDistance).toBeGreaterThan(0)
      expect(result.estimatedTime).toBeGreaterThan(0)
      expect(result.cost).toBeGreaterThan(0)
    })
  })

  describe('trackInventory', () => {
    it('should detect low stock items', () => {
      const items: InventoryItem[] = [
        {
          id: '1',
          name: 'Widget A',
          quantity: 5,
          unit: 'units',
          minStock: 10
        }
      ]

      const result = manager.trackInventory(items)

      expect(result.alerts.length).toBe(1)
      expect(result.alerts[0].type).toBe('low-stock')
      expect(result.recommendations).toContain('Reorder Widget A')
    })

    it('should detect out of stock items', () => {
      const items: InventoryItem[] = [
        {
          id: '1',
          name: 'Widget A',
          quantity: 0,
          unit: 'units',
          minStock: 10
        }
      ]

      const result = manager.trackInventory(items)

      expect(result.alerts.length).toBe(1)
      expect(result.alerts[0].type).toBe('out-of-stock')
      expect(result.alerts[0].severity).toBe('high')
    })

    it('should detect overstock items', () => {
      const items: InventoryItem[] = [
        {
          id: '1',
          name: 'Widget A',
          quantity: 150,
          unit: 'units',
          minStock: 10,
          maxStock: 100
        }
      ]

      const result = manager.trackInventory(items)

      expect(result.alerts.length).toBe(1)
      expect(result.alerts[0].type).toBe('overstock')
    })
  })

  describe('calculateCosts', () => {
    it('should calculate shipment costs', () => {
      const shipment: Shipment = {
        id: '1',
        origin: { address: 'A', lat: 0, lng: 0 },
        destination: { address: 'B', lat: 1, lng: 1 },
        weight: 100,
        volume: 5,
        items: []
      }

      const result = manager.calculateCosts(shipment)

      expect(result.total).toBeGreaterThan(0)
      expect(result.baseCost).toBe(10)
      expect(result.weightCost).toBeGreaterThan(0)
      expect(result.volumeCost).toBeGreaterThan(0)
      expect(result.breakdown.length).toBe(5)
    })
  })

  describe('estimateDelivery', () => {
    it('should estimate delivery time', () => {
      const origin: Location = { address: 'A', lat: 0, lng: 0 }
      const destination: Location = { address: 'B', lat: 1, lng: 1 }

      const result = manager.estimateDelivery(origin, destination)

      expect(result.estimatedDays).toBeGreaterThan(0)
      expect(result.estimatedDate).toBeInstanceOf(Date)
      expect(result.confidence).toBeGreaterThan(0)
      expect(result.confidence).toBeLessThanOrEqual(1)
    })
  })
})
