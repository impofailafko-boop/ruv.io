// Dashboard JavaScript
// Initializes maps, charts, and interactivity

// Sample data (in production, this would come from your API)
const sampleData = {
    waypoints: [
        { address: 'Warehouse', lat: 40.7128, lng: -74.0060, name: 'Main Warehouse' },
        { address: 'Customer B', lat: 40.7489, lng: -73.9680, name: 'Brooklyn Store' },
        { address: 'Customer C', lat: 40.7614, lng: -73.9776, name: 'Manhattan Office' },
        { address: 'Customer A', lat: 40.7580, lng: -73.9855, name: 'Central Park Branch' }
    ],
    inventory: [
        { name: 'Product A', current: 5, min: 10, max: 50, unit: 'boxes' },
        { name: 'Product B', current: 50, min: 20, max: 100, unit: 'units' },
        { name: 'Product C', current: 0, min: 5, max: 20, unit: 'pallets' }
    ],
    costs: [
        { label: 'Base Cost', amount: 10.00 },
        { label: 'Distance', amount: 2.66 },
        { label: 'Weight', amount: 15.00 },
        { label: 'Volume', amount: 0.13 },
        { label: 'Fees', amount: 1.90 }
    ]
};

// Initialize map
let map;
let routeLayer;

function initMap() {
    // Create map centered on NYC
    map = L.map('map').setView([40.7489, -73.9680], 12);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);

    // Add markers for each waypoint
    sampleData.waypoints.forEach((point, index) => {
        const icon = L.divIcon({
            className: 'custom-marker',
            html: `<div style="
                background: ${index === 0 ? '#10b981' : index === sampleData.waypoints.length - 1 ? '#ef4444' : '#3b82f6'};
                color: white;
                width: 32px;
                height: 32px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                font-size: 14px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            ">${index === 0 ? '🏠' : index + 1}</div>`,
            iconSize: [32, 32],
            iconAnchor: [16, 16]
        });

        L.marker([point.lat, point.lng], { icon })
            .bindPopup(`<strong>${point.name}</strong><br>${point.address}`)
            .addTo(map);
    });

    // Draw route line
    const routeCoordinates = sampleData.waypoints.map(p => [p.lat, p.lng]);
    routeLayer = L.polyline(routeCoordinates, {
        color: '#3b82f6',
        weight: 4,
        opacity: 0.7,
        dashArray: '10, 5',
        lineJoin: 'round'
    }).addTo(map);

    // Fit map to route bounds
    map.fitBounds(routeLayer.getBounds(), { padding: [50, 50] });

    // Animate route drawing
    animateRoute();
}

function animateRoute() {
    let progress = 0;
    const totalPoints = sampleData.waypoints.length;

    const interval = setInterval(() => {
        progress += 0.02;
        if (progress >= 1) {
            clearInterval(interval);
            return;
        }

        const pointIndex = Math.floor(progress * (totalPoints - 1));
        const nextIndex = Math.min(pointIndex + 1, totalPoints - 1);
        const segmentProgress = (progress * (totalPoints - 1)) - pointIndex;

        const currentPoint = sampleData.waypoints[pointIndex];
        const nextPoint = sampleData.waypoints[nextIndex];

        const lat = currentPoint.lat + (nextPoint.lat - currentPoint.lat) * segmentProgress;
        const lng = currentPoint.lng + (nextPoint.lng - currentPoint.lng) * segmentProgress;

        // Add a pulse animation at current position
        if (Math.random() > 0.7) {
            L.circle([lat, lng], {
                radius: 50,
                color: '#3b82f6',
                fillColor: '#3b82f6',
                fillOpacity: 0.3,
                weight: 2
            }).addTo(map).setTimeout(() => {
                map.removeLayer(this);
            }, 1000);
        }
    }, 50);
}

// Initialize Inventory Chart
let inventoryChart;

function initInventoryChart() {
    const ctx = document.getElementById('inventoryChart');
    if (!ctx) return;

    inventoryChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sampleData.inventory.map(item => item.name),
            datasets: [
                {
                    label: 'Current Stock',
                    data: sampleData.inventory.map(item => item.current),
                    backgroundColor: sampleData.inventory.map(item =>
                        item.current === 0 ? 'rgba(239, 68, 68, 0.8)' :
                        item.current <= item.min ? 'rgba(245, 158, 11, 0.8)' :
                        'rgba(16, 185, 129, 0.8)'
                    ),
                    borderWidth: 0,
                    borderRadius: 6
                },
                {
                    label: 'Min Stock',
                    data: sampleData.inventory.map(item => item.min),
                    type: 'line',
                    borderColor: 'rgba(156, 163, 175, 0.8)',
                    borderDash: [5, 5],
                    pointRadius: 0,
                    fill: false,
                    tension: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 15
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const item = sampleData.inventory[context.dataIndex];
                            return `${context.dataset.label}: ${context.parsed.y} ${item.unit}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Initialize Cost Chart
let costChart;

function initCostChart() {
    const ctx = document.getElementById('costChart');
    if (!ctx) return;

    costChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: sampleData.costs.map(item => item.label),
            datasets: [{
                data: sampleData.costs.map(item => item.amount),
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(6, 182, 212, 0.8)',
                    'rgba(156, 163, 175, 0.8)'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 12,
                        font: {
                            size: 11
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: $${context.parsed.toFixed(2)}`;
                        }
                    }
                }
            },
            cutout: '65%'
        }
    });
}

// Interactive Functions
function recalculateRoute() {
    console.log('Recalculating route...');

    // Animate button
    const btn = event.target.closest('button');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="rotating"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg> Calculating...';
    btn.disabled = true;

    setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.disabled = false;

        // Re-animate the route
        if (routeLayer) {
            map.removeLayer(routeLayer);
            const routeCoordinates = sampleData.waypoints.map(p => [p.lat, p.lng]);
            routeLayer = L.polyline(routeCoordinates, {
                color: '#3b82f6',
                weight: 4,
                opacity: 0.7,
                dashArray: '10, 5',
                lineJoin: 'round'
            }).addTo(map);
            animateRoute();
        }

        showNotification('Route optimized successfully!', 'success');
    }, 2000);
}

function exportRoute() {
    console.log('Exporting route...');
    showNotification('Route exported to downloads folder', 'success');

    // In a real app, this would trigger a CSV/PDF download
    const routeData = sampleData.waypoints.map((point, index) => ({
        stop: index + 1,
        address: point.address,
        name: point.name,
        coordinates: `${point.lat}, ${point.lng}`
    }));

    console.log('Route data:', routeData);
}

function refreshInventory() {
    console.log('Refreshing inventory...');
    const btn = event.target.closest('button');
    btn.classList.add('rotating');

    setTimeout(() => {
        btn.classList.remove('rotating');
        showNotification('Inventory refreshed', 'success');
    }, 1500);
}

function reorderItem(itemName) {
    console.log(`Reordering ${itemName}...`);
    showNotification(`Reorder request sent for ${itemName}`, 'success');
}

function updateCostPeriod(period) {
    console.log(`Updating cost period to: ${period}`);
    // In a real app, this would fetch and update the cost data
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
        font-weight: 500;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }

    .rotating {
        animation: rotate 1s linear infinite;
    }

    @keyframes rotate {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }

    .rotating svg {
        display: inline-block;
    }
`;
document.head.appendChild(style);

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing Logistics Dashboard...');

    // Initialize map
    initMap();

    // Initialize charts
    initInventoryChart();
    initCostChart();

    // Add live clock to delivery estimates
    updateClock();
    setInterval(updateClock, 1000);

    console.log('✅ Dashboard initialized successfully!');
    showNotification('Dashboard loaded successfully!', 'success');
});

function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });

    // Update any time displays (could add a live clock widget)
    document.querySelectorAll('.live-time').forEach(el => {
        el.textContent = timeString;
    });
}

// Export functions for global access
window.recalculateRoute = recalculateRoute;
window.exportRoute = exportRoute;
window.refreshInventory = refreshInventory;
window.reorderItem = reorderItem;
window.updateCostPeriod = updateCostPeriod;
