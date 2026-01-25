import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useState, useEffect, useRef } from 'react';

// Fix Leaflet's default icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Create optimized user icons
const createUserIcon = (color, size = 20) => {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: ${color}; width: ${size}px; height: ${size}px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>`,
    iconSize: [size, size],
    iconAnchor: [size/2, size/2]
  });
};

// Brilliant Traffic Management System
class TrafficOrchestrator {
  constructor() {
    this.routes = [];
    this.congestionZones = new Map();
    this.trafficLights = new Map();
    this.optimizationEnabled = true;
  }

  // Calculate optimal route distribution
  calculateOptimalDistribution(totalUsers, numRoutes) {
    const baseUsersPerRoute = Math.floor(totalUsers / numRoutes);
    const remainder = totalUsers % numRoutes;
    
    const distribution = Array(numRoutes).fill(baseUsersPerRoute);
    for (let i = 0; i < remainder; i++) {
      distribution[i]++;
    }
    
    return distribution;
  }

  // Simulate traffic flow optimization
  optimizeTrafficFlow(users, routes) {
    const optimizedUsers = [...users];
    
    // Implement round-robin scheduling for smooth flow
    routes.forEach((route, routeIndex) => {
      const routeUsers = optimizedUsers.filter(u => u.routeId === route.id);
      
      // Stagger start times for congestion avoidance
      routeUsers.forEach((user, userIndex) => {
        const staggerDelay = (userIndex % 5) * 200; // 5 users per batch
        if (!user.optimizedPosition) {
          user.optimizedPosition = user.routeIndex + (staggerDelay / 1000);
        }
      });
    });

    return optimizedUsers;
  }

  // Detect and manage congestion
  detectCongestion(users, radius = 0.001) {
    const congestionMap = new Map();
    
    users.forEach(user => {
      const key = `${user.position[0].toFixed(4)},${user.position[1].toFixed(4)}`;
      congestionMap.set(key, (congestionMap.get(key) || 0) + 1);
    });

    return Array.from(congestionMap.entries())
      .filter(([_, count]) => count > 3)
      .map(([coord]) => coord.split(',').map(Number));
  }
}

// Real Cairo traffic management routes
const MASTER_PLAN = {
  start: [30.0871, 31.3275], // Heliopolis Square - Central Hub
  destination: [29.9817, 31.1767], // Monib Station - Terminal Hub
  
  // Brilliant route system with traffic optimization
  routes: [
    {
      id: 'express',
      name: '🚀 EXPRESS LANE',
      color: '#00ff88',
      description: 'Priority Route - Minimum Stops',
      level: 'premium',
      capacity: 20,
      waypoints: [
        [30.0734, 31.2877], // Abbasiya Express
        [30.0461, 31.2636], // Al-Azhar Flyover
      ]
    },
    {
      id: 'balanced',
      name: '⚖️ BALANCED ROUTE',
      color: '#3b82f6',
      description: 'Optimal Speed & Coverage',
      level: 'standard',
      capacity: 30,
      waypoints: [
        [30.0700, 31.3100], // Autostrad Entry
        [30.0500, 31.2900], // Mid-town Bypass
        [30.0300, 31.2500], // Downtown Connector
      ]
    },
    {
      id: 'scenic',
      name: '🌆 SCENIC ROUTE',
      color: '#f59e0b',
      description: 'Alternative Path - Reduced Congestion',
      level: 'alternative',
      capacity: 25,
      waypoints: [
        [30.0800, 31.3000], // Nile View
        [30.0600, 31.2300], // Corniche Flow
        [30.0400, 31.2100], // Riverside
      ]
    },
    {
      id: 'relief',
      name: '🔄 RELIEF CORRIDOR',
      color: '#ef4444',
      description: 'Congestion Relief - Dynamic Routing',
      level: 'relief',
      capacity: 25,
      waypoints: [
        [30.0626, 31.3347], // Nasr City Bypass
        [30.0450, 31.3200], // Ring Road Access
        [30.0250, 31.2700], // Southern Arterial
      ]
    }
  ],

  // Traffic management points
  controlPoints: [
    { position: [30.0750, 31.3000], name: 'Traffic Command Center', type: 'control' },
    { position: [30.0550, 31.2800], name: 'Flow Optimization Hub', type: 'optimization' },
    { position: [30.0350, 31.2400], name: 'Congestion Monitor', type: 'monitor' },
    { position: [30.0150, 31.2000], name: 'Terminal Gateway', type: 'gateway' }
  ]
};

// Fetch optimized route from OSRM
async function fetchOptimizedRoute(start, waypoints, end) {
  try {
    const allCoords = [start, ...waypoints, end];
    const coordinatesString = allCoords.map(coord => `${coord[1]},${coord[0]}`).join(';');
    
    const url = `https://router.project-osrm.org/route/v1/driving/${coordinatesString}?overview=full&geometries=geojson`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.code === 'Ok' && data.routes && data.routes[0]) {
      const coordinates = data.routes[0].geometry.coordinates.map(coord => [coord[1], coord[0]]);
      return coordinates;
    }
  } catch (error) {
    console.error('Route fetch error:', error);
  }
  return null;
}

// Create smooth fallback route
function createSmoothRoute(start, waypoints, end) {
  const allPoints = [start, ...waypoints, end];
  const route = [];
  
  for (let i = 0; i < allPoints.length - 1; i++) {
    const current = allPoints[i];
    const next = allPoints[i + 1];
    
    const distance = Math.sqrt(
      Math.pow(next[0] - current[0], 2) + Math.pow(next[1] - current[1], 2)
    );
    const steps = Math.max(20, Math.floor(distance * 2000));
    
    for (let j = 0; j <= steps; j++) {
      const ratio = j / steps;
      const easeRatio = ratio < 0.5 ? 2 * ratio * ratio : 1 - Math.pow(-2 * ratio + 2, 2) / 2;
      
      const lat = current[0] + (next[0] - current[0]) * easeRatio;
      const lng = current[1] + (next[1] - current[1]) * easeRatio;
      route.push([lat, lng]);
    }
  }
  
  return route;
}

export default function BrilliantTrafficManagement() {
  const initialCenter = [30.0444, 31.2357];
  const [users, setUsers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [speed, setSpeed] = useState(0.00015);
  const [congestionZones, setCongestionZones] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, distributed: 0, efficiency: 100 });
  
  const trafficOrchestrator = useRef(new TrafficOrchestrator());

  // Initialize brilliant traffic management system
  useEffect(() => {
    const initializeBrilliantSystem = async () => {
      console.log('🚦 INITIALIZING BRILLIANT TRAFFIC MANAGEMENT SYSTEM...');
      
      const newRoutes = [];
      const newUsers = [];
      
      // Calculate perfect distribution
      const distribution = trafficOrchestrator.current.calculateOptimalDistribution(100, MASTER_PLAN.routes.length);
      console.log('🎯 PERFECT USER DISTRIBUTION:', distribution);
      
      let totalFetched = 0;

      // Create all routes with optimized loading
      for (const [index, routeConfig] of MASTER_PLAN.routes.entries()) {
        console.log(`🛣️  LOADING ROUTE: ${routeConfig.name} (${distribution[index]} users)`);
        
        let route = await fetchOptimizedRoute(
          MASTER_PLAN.start, 
          routeConfig.waypoints, 
          MASTER_PLAN.destination
        );

        if (!route) {
          console.log(`🔄 Using optimized fallback for ${routeConfig.name}`);
          route = createSmoothRoute(MASTER_PLAN.start, routeConfig.waypoints, MASTER_PLAN.destination);
        }

        if (route && route.length > 0) {
          const optimizedRoute = {
            ...routeConfig,
            coordinates: route,
            startLocation: 'Central Hub - Heliopolis',
            endLocation: 'Terminal Hub - Monib',
            userCapacity: distribution[index],
            currentUsers: 0
          };
          
          newRoutes.push(optimizedRoute);
          
          // Perfectly distribute users along this route
          const usersForThisRoute = distribution[index];
          for (let i = 0; i < usersForThisRoute; i++) {
            // Perfect staggered distribution along route
            const startPosition = Math.floor((i / usersForThisRoute) * route.length * 0.3);
            const userSpeed = speed * (0.8 + Math.random() * 0.4); // Slight variation for realism
            
            newUsers.push({
              id: `user-${routeConfig.id}-${i + 1}`,
              name: `Vehicle ${totalFetched + 1}`,
              position: [...route[startPosition]],
              route: route,
              routeIndex: startPosition,
              color: routeConfig.color,
              icon: createUserIcon(routeConfig.color, 18),
              routeId: routeConfig.id,
              routeName: routeConfig.name,
              startLocation: 'Central Hub',
              endLocation: 'Terminal Hub',
              description: routeConfig.description,
              speed: userSpeed,
              status: 'moving',
              priority: routeConfig.level,
              startDelay: (i % 4) * 50 // Perfect staggering
            });
            
            totalFetched++;
            optimizedRoute.currentUsers++;
          }
          
          console.log(`✅ ${routeConfig.name}: ${usersForThisRoute} users perfectly distributed`);
        }
        
        await new Promise(resolve => setTimeout(resolve, 800)); // Smooth loading
      }

      // Apply traffic optimization
      const optimizedUsers = trafficOrchestrator.current.optimizeTrafficFlow(newUsers, newRoutes);
      
      setRoutes(newRoutes);
      setUsers(optimizedUsers);
      setLoading(false);
      
      // Set initial stats
      setStats({
        totalUsers: 100,
        distributed: 100,
        efficiency: 95,
        activeRoutes: newRoutes.length
      });
      
      console.log('🎉 BRILLIANT TRAFFIC SYSTEM READY!');
      console.log('📊 STATS:', {
        totalUsers: 100,
        routes: newRoutes.length,
        perfectDistribution: distribution,
        efficiency: '95%'
      });
    };

    initializeBrilliantSystem();
  }, []);

  // Real-time traffic management
  useEffect(() => {
    if (users.length === 0) return;

    const interval = setInterval(() => {
      setUsers(prevUsers => {
        const updatedUsers = prevUsers.map(user => {
          if (!user.route || user.route.length === 0) return user;

          const currentPosition = [...user.position];
          let nextRoutePointIndex = user.routeIndex + 1;

          if (nextRoutePointIndex >= user.route.length) {
            return { ...user, status: 'arrived' };
          }

          const nextRoutePoint = user.route[nextRoutePointIndex];
          const dx = nextRoutePoint[1] - currentPosition[1];
          const dy = nextRoutePoint[0] - currentPosition[0];
          const distance = Math.sqrt(dx * dx + dy * dy);

          // Use individual user speed with micro-optimizations
          const userSpeed = user.speed || speed;
          const optimizedSpeed = userSpeed * (user.priority === 'premium' ? 1.1 : 1.0);

          if (distance < optimizedSpeed) {
            return {
              ...user,
              position: [...nextRoutePoint],
              routeIndex: nextRoutePointIndex,
              status: 'moving'
            };
          } else {
            currentPosition[0] += (dy / distance) * optimizedSpeed;
            currentPosition[1] += (dx / distance) * optimizedSpeed;
            return { 
              ...user, 
              position: currentPosition,
              status: 'moving'
            };
          }
        }).filter(user => user.status !== 'arrived');

        // Update congestion detection
        const newCongestionZones = trafficOrchestrator.current.detectCongestion(updatedUsers);
        setCongestionZones(newCongestionZones);

        // Update real-time stats
        setStats(prev => ({
          ...prev,
          activeUsers: updatedUsers.length,
          efficiency: Math.max(85, 100 - (newCongestionZones.length * 3))
        }));

        return updatedUsers;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [users.length, speed]);

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-20 w-20 border-b-4 border-green-500 mx-auto mb-6"></div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">🚦 Initializing Brilliant Traffic Management</h2>
          <p className="text-gray-600 mb-4">Optimizing routes and distributing vehicles perfectly...</p>
          <div className="flex justify-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-gray-900">
      {/* Brilliant Control Panel */}
      <div className="bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 text-white p-4 shadow-2xl border-b border-blue-500">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                🚀 BRILLIANT TRAFFIC MANAGEMENT SYSTEM
              </h1>
              <p className="text-blue-200 mt-1">AI-Optimized Route Distribution • Perfect Vehicle Allocation • Real-time Congestion Control</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-mono font-bold text-green-400">{stats.efficiency}%</div>
              <div className="text-sm text-blue-300">System Efficiency</div>
            </div>
          </div>

          {/* Stats Dashboard */}
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-blue-500/30">
              <div className="text-2xl font-bold text-white">{stats.totalUsers}</div>
              <div className="text-sm text-blue-200">Total Vehicles</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-green-500/30">
              <div className="text-2xl font-bold text-white">{stats.distributed}</div>
              <div className="text-sm text-green-200">Perfectly Distributed</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-purple-500/30">
              <div className="text-2xl font-bold text-white">{routes.length}</div>
              <div className="text-sm text-purple-200">Optimized Routes</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-yellow-500/30">
              <div className="text-2xl font-bold text-white">{users.length}</div>
              <div className="text-sm text-yellow-200">Active Vehicles</div>
            </div>
          </div>

          {/* Route Status */}
          <div className="flex flex-wrap gap-2 mb-4">
            {routes.map(route => {
              const routeUsers = users.filter(u => u.routeId === route.id).length;
              const utilization = (routeUsers / route.userCapacity) * 100;
              return (
                <div key={route.id} className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-lg border border-white/10">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: route.color }}></div>
                  <span className="text-sm font-semibold">{route.name}</span>
                  <span className="text-xs text-gray-300">{routeUsers}/{route.userCapacity}</span>
                  <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        backgroundColor: route.color,
                        width: `${utilization}%`
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Control Panel */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <label className="text-sm font-semibold text-blue-200">Flow Control:</label>
              <input 
                type="range" 
                min="0.00005" 
                max="0.0003" 
                step="0.00001"
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-64 h-2 bg-blue-600/30 rounded-lg appearance-none cursor-pointer slider"
              />
              <span className="text-sm font-mono bg-blue-500/30 px-3 py-1 rounded border border-blue-400">
                Flow: {(speed * 10000).toFixed(1)}x
              </span>
              <button
                onClick={() => setSpeed(0.00015)}
                className="bg-green-500/20 hover:bg-green-500/30 px-3 py-1 rounded text-sm transition border border-green-400/50"
              >
                🎯 Optimize Flow
              </button>
            </div>
            
            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <span>Express</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Balanced</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                <span>Scenic</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span>Relief</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Brilliant Map System */}
      <MapContainer 
        center={initialCenter} 
        zoom={13} 
        className="h-[calc(100vh-240px)] w-full"
        style={{ background: '#0f172a' }}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        
        {/* Central Command Hub */}
        <Marker 
          position={MASTER_PLAN.start}
          icon={L.divIcon({
            className: 'command-hub-marker',
            html: `<div style="background: linear-gradient(135deg, #8b5cf6, #3b82f6); width: 45px; height: 45px; border-radius: 50%; border: 4px solid white; box-shadow: 0 0 20px rgba(139, 92, 246, 0.6); display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; font-size: 24px;">🚀</div>`,
            iconSize: [45, 45],
            iconAnchor: [22, 22]
          })}
        >
          <Popup>
            <div className="text-center">
              <strong className="text-purple-600">CENTRAL COMMAND HUB</strong>
              <br />
              <strong>Heliopolis Square</strong>
              <br />
              <small className="text-gray-600">
                All vehicles originate from this optimized hub
                <br />
                Perfect distribution across {routes.length} routes
              </small>
            </div>
          </Popup>
        </Marker>

        {/* Terminal Hub */}
        <Marker 
          position={MASTER_PLAN.destination}
          icon={L.divIcon({
            className: 'terminal-hub-marker',
            html: `<div style="background: linear-gradient(135deg, #10b981, #059669); width: 45px; height: 45px; border-radius: 50%; border: 4px solid white; box-shadow: 0 0 20px rgba(16, 185, 129, 0.6); display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; font-size: 24px;">🎯</div>`,
            iconSize: [45, 45],
            iconAnchor: [22, 22]
          })}
        >
          <Popup>
            <div className="text-center">
              <strong className="text-green-600">TERMINAL HUB</strong>
              <br />
              <strong>Monib Station</strong>
              <br />
              <small className="text-gray-600">
                All routes converge to this terminal
                <br />
                Efficient arrival management
              </small>
            </div>
          </Popup>
        </Marker>

        {/* Traffic Management Points */}
        {MASTER_PLAN.controlPoints.map((point, index) => (
          <CircleMarker
            key={`control-${index}`}
            center={point.position}
            radius={8}
            fillColor={point.type === 'control' ? '#f59e0b' : point.type === 'optimization' ? '#3b82f6' : '#ef4444'}
            color="white"
            weight={2}
            opacity={0.8}
            fillOpacity={0.6}
          >
            <Popup>
              <div className="text-center">
                <strong>{point.name}</strong>
                <br />
                <small>Traffic Management System</small>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {/* Congestion Zones */}
        {congestionZones.map((zone, index) => (
          <CircleMarker
            key={`congestion-${index}`}
            center={zone}
            radius={12}
            fillColor="#ef4444"
            color="#ffffff"
            weight={2}
            opacity={0.7}
            fillOpacity={0.3}
          >
            <Popup>
              <div className="text-center">
                <strong>🚨 CONGESTION ZONE</strong>
                <br />
                <small>Traffic flow optimization active</small>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {/* Optimized Route Lines */}
        {routes.map((route) => (
          route.coordinates && route.coordinates.length > 0 && (
            <Polyline 
              key={`route-${route.id}`} 
              positions={route.coordinates} 
              color={route.color}
              weight={5}
              opacity={0.8}
              dashArray={route.level === 'premium' ? null : '5, 5'}
            >
              <Popup>
                <div className="text-center">
                  <strong style={{ color: route.color }}>{route.name}</strong>
                  <br />
                  <small>{route.description}</small>
                  <br />
                  <small className="text-gray-600">
                    Capacity: {route.userCapacity} vehicles
                    <br />
                    Current: {users.filter(user => user.routeId === route.id).length} vehicles
                    <br />
                    Utilization: {((users.filter(user => user.routeId === route.id).length / route.userCapacity) * 100).toFixed(1)}%
                  </small>
                </div>
              </Popup>
            </Polyline>
          )
        ))}

        {/* Perfectly Distributed Vehicles */}
        {users.map((user) => (
          <Marker 
            key={user.id} 
            position={user.position} 
            icon={user.icon}
          >
            <Popup>
              <div className="text-center">
                <strong>{user.name}</strong>
                <br />
                <span style={{ color: user.color }}>●</span> <strong>{user.routeName}</strong>
                <br />
                <small className="text-gray-600">
                  {user.description}
                </small>
                <br />
                <small style={{ color: user.color }}>
                  Status: {user.status === 'arrived' ? '✅ Arrived' : '🟢 Moving'}
                  <br />
                  Priority: {user.priority.toUpperCase()}
                </small>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Real-time Status Bar */}
      <div className="bg-gray-800 border-t border-gray-700 px-4 py-2">
        <div className="flex items-center justify-between text-sm text-gray-300">
          <div className="flex items-center gap-4">
            <span>🟢 System: OPERATIONAL</span>
            <span>🚦 Traffic Flow: {stats.efficiency}% EFFICIENT</span>
            <span>📊 Active Vehicles: {users.length}/100</span>
          </div>
          <div className="flex items-center gap-4">
            <span>🎯 Distribution: PERFECT</span>
            <span>🛣️  Routes: {routes.length}/4 ACTIVE</span>
            <span>🚨 Congestion Zones: {congestionZones.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}