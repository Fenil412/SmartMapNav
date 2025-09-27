import { RoutePlanningPanel } from '../RoutePlanningPanel';
import { GraphNode, PathfindingResult } from '@shared/schema';

// Mock data for demonstration
const mockNodes: GraphNode[] = [
  { id: 'node1', lat: 37.7749, lng: -122.4194, name: 'Union Square', type: 'landmark' },
  { id: 'node2', lat: 37.7849, lng: -122.4094, name: 'Chinatown', type: 'landmark' },
  { id: 'node3', lat: 37.7649, lng: -122.4294, name: 'Mission District', type: 'landmark' },
  { id: 'node4', lat: 37.7949, lng: -122.3994, name: 'Financial District', type: 'intersection' },
  { id: 'node5', lat: 37.7549, lng: -122.4394, name: 'Castro', type: 'poi' },
  { id: 'node6', lat: 37.8049, lng: -122.4294, name: 'Nob Hill', type: 'landmark' },
];

const mockCurrentRoute: PathfindingResult = {
  path: ['node1', 'node2', 'node4'],
  totalWeight: 15.5,
  totalDistance: 3.2,
  algorithm: 'astar',
  computationTime: 24,
  nodesVisited: 12,
  pathFound: true,
};

export default function RoutePlanningPanelExample() {
  const handleRouteRequest = (startNodeId: string, endNodeId: string, algorithm: string) => {
    console.log('Route requested:', { startNodeId, endNodeId, algorithm });
  };

  const handleClearRoute = () => {
    console.log('Clearing current route');
  };

  return (
    <div className="max-w-md">
      <RoutePlanningPanel
        availableNodes={mockNodes}
        onRouteRequest={handleRouteRequest}
        currentRoute={mockCurrentRoute}
        isCalculating={false}
        selectedStartNode={mockNodes[0]}
        selectedEndNode={mockNodes[3]}
        onClearRoute={handleClearRoute}
      />
    </div>
  );
}