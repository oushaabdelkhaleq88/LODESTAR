import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useState, useEffect } from 'react';

// Fix Leaflet's default icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Create user icons with different colors
const createUserIcon = (color) => {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 3px 8px rgba(0,0,0,0.4);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

// Key locations in Cairo - focusing on Salah Salem Street (most congested)
const locations = [
  { name: 'Cairo International Airport', coords: [30.1219, 31.4056] },
  { name: 'Heliopolis Square', coords: [30.0871, 31.3275] },
  { name: 'Salah Salem - Abbasiya', coords: [30.0734, 31.2877] },
  { name: 'Salah Salem - Al-Azhar', coords: [30.0461, 31.2636] },
  { name: 'Citadel of Cairo', coords: [30.0290, 31.2600] },
  { name: 'Giza Square', coords: [30.0106, 31.2067] },
  { name: 'Faisal Street', coords: [29.9950, 31.1900] },
  { name: 'Monib Metro Station', coords: [29.9817, 31.1767] }
];

// Fetch route from OSRM (Open Source Routing Machine)
async function fetchRoute(start, end) {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.code === 'Ok' && data.routes && data.routes[0]) {
      // Convert from [lng, lat] to [lat, lng] format for Leaflet
      const coordinates = data.routes[0].geometry.coordinates.map(coord => [coord[1], coord[0]]);
      return coordinates;
    }
  } catch (error) {
    console.error('Error fetching route:', error);
  }
  return null;
}

export default function MapView() {
  const initialCenter = [30.0550, 31.2500]; // Center of Greater Cairo Metropolitan Area
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [speed, setSpeed] = useState(0.0002); // Adjustable speed variable

  // Initialize users with routes from OSRM
  useEffect(() => {
    const initializeUsers = async () => {
      const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#06b6d4', '#f97316', '#a855f7', '#14b8a6', '#f43f5e', '#eab308'];
      const newUsers = [];
      const numUsers = 100;
      
      // All users will follow Salah Salem Street - the most congested arterial road
      // Route: Cairo Airport to Monib Metro Station (28 km congested corridor)
      const startIdx = 0; // Cairo International Airport
      const endIdx = 7;   // Monib Metro Station
      const startLoc = locations[startIdx];
      const endLoc = locations[endIdx];
      
      console.log(`Fetching route along Salah Salem Street (most congested): ${startLoc.name} to ${endLoc.name}...`);
      
      // Fetch the single route that all users will follow
      const sharedRoute = await fetchRoute(startLoc.coords, endLoc.coords);
      
      if (sharedRoute && sharedRoute.length > 0) {
        console.log(`Route fetched with ${sharedRoute.length} points`);
        
        // Create 100 users, all on the same route but distributed along it
        for (let i = 0; i < numUsers; i++) {
          // Distribute users evenly along the route
          const startPosition = Math.floor((i / numUsers) * sharedRoute.length);
          
          newUsers.push({
            id: `user${i + 1}`,
            name: `مستخدم ${i + 1}`,
            position: [...sharedRoute[startPosition]],
            route: sharedRoute,
            routeIndex: startPosition,
            color: colors[i % colors.length],
            icon: createUserIcon(colors[i % colors.length]),
            startLocation: startLoc.name,
            endLocation: endLoc.name,
            routePair: [startIdx, endIdx],
            allLocations: locations
          });
        }
        
        console.log(`Successfully created ${newUsers.length} users on the same route`);
      } else {
        console.error('Failed to fetch route');
      }

      setUsers(newUsers);
      setLoading(false);
    };

    initializeUsers();
  }, []);

  // Movement interval
  useEffect(() => {
    if (users.length === 0) return;

    const interval = setInterval(() => {
      setUsers((prevUsers) =>
        prevUsers
          .map((user) => {
            if (!user.route || user.route.length === 0) return user;

            // Use the global speed variable
            const currentPosition = [...user.position];
            let nextRoutePointIndex = user.routeIndex + 1;

            // If reached end of route, remove this user
            if (nextRoutePointIndex >= user.route.length) {
              return null; // Mark for removal
            }

            const nextRoutePoint = user.route[nextRoutePointIndex];
            const dx = nextRoutePoint[1] - currentPosition[1];
            const dy = nextRoutePoint[0] - currentPosition[0];
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < speed) {
              return {
                ...user,
                position: [...nextRoutePoint],
                routeIndex: nextRoutePointIndex
              };
            } else {
              currentPosition[0] += (dy / distance) * speed;
              currentPosition[1] += (dx / distance) * speed;
              return { ...user, position: currentPosition };
            }
          })
          .filter(user => user !== null) // Remove users that reached destination
      );
    }, 100);

    return () => clearInterval(interval);
  }, [users.length, speed]); // Re-run when speed changes

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl font-semibold text-gray-700">Loading real Cairo routes...</p>
          <p className="text-sm mt-2">Fetching real congested route from OpenStreetMap...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 shadow-lg">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-center">طريق صلاح سالم - أكثر الطرق ازدحامًا في القاهرة</h1>
          <p className="text-sm mt-1 text-center">Salah Salem Street - Cairo's Most Congested Route | {users.length}/100 Users Active: Airport → Monib (28 km)</p>
          
          <div className="mt-3 flex items-center justify-center gap-4">
            <label className="text-sm font-semibold">Speed Control:</label>
            <input 
              type="range" 
              min="0.00005" 
              max="0.0005" 
              step="0.00001"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-64 h-2 bg-white/30 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-sm font-mono bg-white/20 px-3 py-1 rounded">
              {(speed * 10000).toFixed(2)}x
            </span>
            <button
              onClick={() => setSpeed(0.0002)}
              className="bg-white/20 hover:bg-white/30 px-3 py-1 rounded text-sm transition"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
      <MapContainer center={initialCenter} zoom={12} className="h-[calc(100vh-140px)] w-full">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        
        {/* Location markers */}
        {locations.map((loc, idx) => (
          <Marker 
            key={`loc-${idx}`} 
            position={loc.coords}
          >
            <Popup>
              <strong>{loc.name}</strong>
            </Popup>
          </Marker>
        ))}

        {/* User markers */}
        {users.map((user) => (
          <Marker key={user.id} position={user.position} icon={user.icon}>
            <Popup>
              <div className="text-center">
                <strong>{user.name}</strong>
                <br />
                <span style={{ color: user.color }}>●</span> {user.id}
                <br />
                <small className="text-gray-600">
                  {user.startLocation} → {user.endLocation}
                </small>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Route polylines */}
        {users.map((user) => (
          user.route && user.route.length > 0 && (
            <Polyline 
              key={`route-${user.id}`} 
              positions={user.route} 
              color={user.color}
              weight={4}
              opacity={0.6}
            />
          )
        ))}
      </MapContainer>
    </div>
  );
}