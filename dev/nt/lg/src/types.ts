/**
 * Type definitions for nt-logistics package
 */

export interface Location {
  address: string
  lat: number
  lng: number
  name?: string
}

export interface OptimizedRoute {
  waypoints: Location[]
  totalDistance: number
  estimatedTime: number
  cost: number
  route?: string // Encoded route path
}

export interface InventoryItem {
  id: string
  name: string
  quantity: number
  unit: string
  minStock?: number
  maxStock?: number
  location?: string
}

export interface InventoryStatus {
  items: InventoryItem[]
  alerts: InventoryAlert[]
  recommendations: string[]
}

export interface InventoryAlert {
  itemId: string
  itemName: string
  type: 'low-stock' | 'out-of-stock' | 'overstock'
  severity: 'low' | 'medium' | 'high'
  message: string
}

export interface Shipment {
  id: string
  origin: Location
  destination: Location
  weight: number
  volume: number
  items: InventoryItem[]
  deliveryDate?: Date
}

export interface CostBreakdown {
  baseCost: number
  distanceCost: number
  weightCost: number
  volumeCost: number
  additionalFees: number
  total: number
  breakdown: CostItem[]
}

export interface CostItem {
  name: string
  amount: number
  description?: string
}

export interface LogisticsConfig {
  provider?: string
  apiKey?: string
  region?: string
  currency?: string
  distanceUnit?: 'km' | 'miles'
  weightUnit?: 'kg' | 'lbs'
}

export interface DeliveryEstimate {
  origin: Location
  destination: Location
  estimatedDays: number
  estimatedDate: Date
  confidence: number // 0-1
  factors?: string[]
}
