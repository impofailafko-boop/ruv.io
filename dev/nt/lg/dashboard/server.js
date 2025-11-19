/**
 * Simple Express server for Logistics Dashboard
 * Serves the static dashboard and provides API endpoints
 */

const express = require('express');
const path = require('path');
const cors = require('cors');

// Import our logistics manager
const { LogisticsManager } = require('../dist/logistics');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Initialize logistics manager
const logistics = new LogisticsManager({
    currency: 'USD',
    distanceUnit: 'km'
});

// Sample data
const sampleWaypoints = [
    { address: 'Warehouse', lat: 40.7128, lng: -74.0060, name: 'Main Warehouse' },
    { address: 'Customer B', lat: 40.7489, lng: -73.9680, name: 'Brooklyn Store' },
    { address: 'Customer C', lat: 40.7614, lng: -73.9776, name: 'Manhattan Office' },
    { address: 'Customer A', lat: 40.7580, lng: -73.9855, name: 'Central Park Branch' }
];

const sampleInventory = [
    { id: '1', name: 'Product A', quantity: 5, unit: 'boxes', minStock: 10, maxStock: 50 },
    { id: '2', name: 'Product B', quantity: 50, unit: 'units', minStock: 20, maxStock: 100 },
    { id: '3', name: 'Product C', quantity: 0, unit: 'pallets', minStock: 5, maxStock: 20 }
];

const sampleShipment = {
    id: 'SHIP-001',
    origin: { address: 'Warehouse', lat: 40.7128, lng: -74.0060 },
    destination: { address: 'Customer', lat: 40.7580, lng: -73.9855 },
    weight: 150,
    volume: 2.5,
    items: []
};

// API Routes

// GET /api/route - Get optimized route
app.get('/api/route', (req, res) => {
    try {
        const route = logistics.optimizeRoute(sampleWaypoints);
        res.json({
            success: true,
            data: {
                ...route,
                waypoints: sampleWaypoints // Include full waypoint data with names
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// POST /api/route - Optimize custom route
app.post('/api/route', (req, res) => {
    try {
        const { waypoints } = req.body;
        if (!waypoints || !Array.isArray(waypoints)) {
            return res.status(400).json({
                success: false,
                error: 'waypoints array is required'
            });
        }

        const route = logistics.optimizeRoute(waypoints);
        res.json({
            success: true,
            data: route
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET /api/inventory - Get inventory status
app.get('/api/inventory', (req, res) => {
    try {
        const status = logistics.trackInventory(sampleInventory);
        res.json({
            success: true,
            data: status
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// POST /api/inventory - Check custom inventory
app.post('/api/inventory', (req, res) => {
    try {
        const { items } = req.body;
        if (!items || !Array.isArray(items)) {
            return res.status(400).json({
                success: false,
                error: 'items array is required'
            });
        }

        const status = logistics.trackInventory(items);
        res.json({
            success: true,
            data: status
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET /api/costs - Get shipping costs
app.get('/api/costs', (req, res) => {
    try {
        const costs = logistics.calculateCosts(sampleShipment);
        res.json({
            success: true,
            data: costs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// POST /api/costs - Calculate custom shipment costs
app.post('/api/costs', (req, res) => {
    try {
        const shipment = req.body;
        if (!shipment.origin || !shipment.destination) {
            return res.status(400).json({
                success: false,
                error: 'origin and destination are required'
            });
        }

        const costs = logistics.calculateCosts(shipment);
        res.json({
            success: true,
            data: costs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET /api/delivery - Get delivery estimate
app.get('/api/delivery', (req, res) => {
    try {
        const estimate = logistics.estimateDelivery(
            sampleShipment.origin,
            sampleShipment.destination
        );
        res.json({
            success: true,
            data: estimate
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET /api/dashboard - Get all dashboard data at once
app.get('/api/dashboard', (req, res) => {
    try {
        const route = logistics.optimizeRoute(sampleWaypoints);
        const inventory = logistics.trackInventory(sampleInventory);
        const costs = logistics.calculateCosts(sampleShipment);
        const delivery = logistics.estimateDelivery(
            sampleShipment.origin,
            sampleShipment.destination
        );

        res.json({
            success: true,
            data: {
                route: {
                    ...route,
                    waypoints: sampleWaypoints
                },
                inventory,
                costs,
                delivery,
                stats: {
                    todayDeliveries: 24,
                    activeRoutes: 3,
                    costSavings: 142.50
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Serve the dashboard
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                            ║
║   🚚 Logistics Management Dashboard                       ║
║                                                            ║
║   Server running on: http://localhost:${PORT}               ║
║                                                            ║
║   API Endpoints:                                          ║
║   • GET  /api/dashboard  - All dashboard data            ║
║   • GET  /api/route      - Optimized route                ║
║   • POST /api/route      - Custom route optimization      ║
║   • GET  /api/inventory  - Inventory status               ║
║   • GET  /api/costs      - Shipping costs                 ║
║   • GET  /api/delivery   - Delivery estimate              ║
║                                                            ║
╚═══════════════════════════════════════════════════════════╝
    `);
});

module.exports = app;
