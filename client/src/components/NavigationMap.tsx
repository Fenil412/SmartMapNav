import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { GraphNode, GraphEdge, PathfindingResult, DynamicEvent } from '@shared/schema';
import { MapPin, Navigation, Zap, Construction, AlertTriangle } from 'lucide-react';

// Fix for default markers in React-Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-shadow.png',
});

interface NavigationMapProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  currentPath?: PathfindingResult;
  dynamicEvents: DynamicEvent[];
  onNodeClick: (node: GraphNode) => void;
  onEdgeClick: (edge: GraphEdge) => void;
  selectedStartNode?: GraphNode;
  selectedEndNode?: GraphNode;
  isCalculating: boolean;
}

function PathVisualization({ path }: { path: PathfindingResult }) {
  const map = useMap();
  
  useEffect(() => {
    if (path && path.path.length > 0) {
      // Focus map on the path
      const bounds = L.latLngBounds(path.path.map(nodeId => {
        // In real implementation, we'd look up coordinates
        return [37.7749 + Math.random() * 0.01, -122.4194 + Math.random() * 0.01];
      }));
      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [path, map]);

  return null;
}

function DynamicEventMarker({ event, position }: { event: DynamicEvent; position: [number, number] }) {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'traffic_jam':
        return AlertTriangle;
      case 'road_closure':
        return Construction;
      case 'construction':
        return Construction;
      default:
        return Zap;
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'traffic_jam':
        return 'text-yellow-600';
      case 'road_closure':
        return 'text-red-600';
      case 'construction':
        return 'text-orange-600';
      default:
        return 'text-blue-600';
    }
  };

  const EventIcon = getEventIcon(event.type);

  return (
    <Marker position={position}>
      <Popup>
        <div className="p-2">
          <div className="flex items-center gap-2 mb-2">
            <EventIcon className={`w-4 h-4 ${getEventColor(event.type)}`} />
            <Badge variant="outline">{event.type.replace('_', ' ')}</Badge>
          </div>
          <p className="text-sm">{event.description || `${event.type} event`}</p>
          <p className="text-xs text-muted-foreground mt-1">
            Impact: {event.impactFactor}x delay
          </p>
        </div>
      </Popup>
    </Marker>
  );
}

export function NavigationMap({
  nodes,
  edges,
  currentPath,
  dynamicEvents,
  onNodeClick,
  onEdgeClick,
  selectedStartNode,
  selectedEndNode,
  isCalculating
}: NavigationMapProps) {
  const [mapCenter] = useState<[number, number]>([37.7749, -122.4194]); // San Francisco

  // Mock path coordinates for visualization
  const pathCoordinates: [number, number][] = currentPath?.path.map((_, index) => [
    37.7749 + (index * 0.001),
    -122.4194 + (index * 0.001)
  ]) || [];

  // Mock event positions
  const eventPositions: [number, number][] = dynamicEvents.map((_, index) => [
    37.7749 + (index * 0.002) + 0.005,
    -122.4194 + (index * 0.002) + 0.005
  ]);

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={mapCenter}
        zoom={13}
        className="h-full w-full rounded-md"
        data-testid="navigation-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Graph nodes */}
        {nodes.map((node, index) => (
          <Marker
            key={node.id}
            position={[
              node.lat || (37.7749 + (index * 0.003)),
              node.lng || (-122.4194 + (index * 0.003))
            ]}
            eventHandlers={{
              click: () => onNodeClick(node)
            }}
          >
            <Popup>
              <div className="p-2">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <Badge variant={node.type === 'landmark' ? 'default' : 'secondary'}>
                    {node.type}
                  </Badge>
                </div>
                <p className="font-medium">{node.name || `Node ${node.id.slice(0, 8)}`}</p>
                <p className="text-xs text-muted-foreground">ID: {node.id.slice(0, 8)}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Selected start/end nodes */}
        {selectedStartNode && (
          <Marker
            position={[selectedStartNode.lat, selectedStartNode.lng]}
            icon={L.divIcon({
              className: 'custom-marker',
              html: '<div style="background: #22c55e; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white;"></div>',
              iconSize: [20, 20],
              iconAnchor: [10, 10]
            })}
          >
            <Popup>Start Node</Popup>
          </Marker>
        )}

        {selectedEndNode && (
          <Marker
            position={[selectedEndNode.lat, selectedEndNode.lng]}
            icon={L.divIcon({
              className: 'custom-marker',
              html: '<div style="background: #ef4444; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white;"></div>',
              iconSize: [20, 20],
              iconAnchor: [10, 10]
            })}
          >
            <Popup>End Node</Popup>
          </Marker>
        )}

        {/* Current path */}
        {currentPath && pathCoordinates.length > 1 && (
          <Polyline
            positions={pathCoordinates}
            color="#2563eb"
            weight={4}
            opacity={0.8}
          />
        )}

        {/* Dynamic events */}
        {dynamicEvents.map((event, index) => (
          <DynamicEventMarker
            key={event.id}
            event={event}
            position={eventPositions[index] || [37.7749, -122.4194]}
          />
        ))}

        {currentPath && <PathVisualization path={currentPath} />}
      </MapContainer>

      {/* Map overlay info */}
      {isCalculating && (
        <div className="absolute top-4 left-4 z-[1000]">
          <Card className="p-3">
            <div className="flex items-center gap-2">
              <div className="animate-spin w-4 h-4 border-2 border-primary border-t-transparent rounded-full"></div>
              <span className="text-sm font-medium">Calculating route...</span>
            </div>
          </Card>
        </div>
      )}

      {currentPath && (
        <div className="absolute top-4 right-4 z-[1000]">
          <Card className="p-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-primary" />
                <Badge variant="outline">{currentPath.algorithm.toUpperCase()}</Badge>
              </div>
              <p className="text-sm font-medium">
                Distance: {currentPath.totalDistance.toFixed(2)} km
              </p>
              <p className="text-sm text-muted-foreground">
                Time: {currentPath.computationTime}ms
              </p>
              <p className="text-sm text-muted-foreground">
                Nodes visited: {currentPath.nodesVisited}
              </p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}