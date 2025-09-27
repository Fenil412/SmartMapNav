import { NavigationMap } from '../NavigationMap';
import { GraphNode, GraphEdge, PathfindingResult, DynamicEvent } from '@shared/schema';

// Mock data for demonstration
const mockNodes: GraphNode[] = [
  { id: 'node1', lat: 37.7749, lng: -122.4194, name: 'Union Square', type: 'landmark' },
  { id: 'node2', lat: 37.7849, lng: -122.4094, name: 'Chinatown', type: 'landmark' },
  { id: 'node3', lat: 37.7649, lng: -122.4294, name: 'Mission District', type: 'landmark' },
  { id: 'node4', lat: 37.7949, lng: -122.3994, name: 'Financial District', type: 'intersection' },
  { id: 'node5', lat: 37.7549, lng: -122.4394, name: 'Castro', type: 'poi' },
];

const mockEdges: GraphEdge[] = [
  { id: 'edge1', from: 'node1', to: 'node2', weight: 5.2, distance: 1.2, roadType: 'street', isActive: true },
  { id: 'edge2', from: 'node2', to: 'node4', weight: 3.8, distance: 0.8, roadType: 'highway', isActive: true },
  { id: 'edge3', from: 'node1', to: 'node3', weight: 7.1, distance: 1.5, roadType: 'street', isActive: false },
  { id: 'edge4', from: 'node3', to: 'node5', weight: 4.3, distance: 1.0, roadType: 'path', isActive: true },
];

const mockCurrentPath: PathfindingResult = {
  path: ['node1', 'node2', 'node4'],
  totalWeight: 9.0,
  totalDistance: 2.0,
  algorithm: 'astar',
  computationTime: 24,
  nodesVisited: 12,
  pathFound: true,
};

const mockDynamicEvents: DynamicEvent[] = [
  {
    id: 'event1',
    type: 'traffic_jam',
    affectedEdgeId: 'edge1',
    affectedNodeId: null,
    impactFactor: 2.5,
    isActive: true,
    startTime: new Date(),
    endTime: null,
    description: 'Heavy traffic on Market Street',
    metadata: {},
  },
  {
    id: 'event2',
    type: 'road_closure',
    affectedEdgeId: 'edge3',
    affectedNodeId: null,
    impactFactor: 999,
    isActive: true,
    startTime: new Date(),
    endTime: null,
    description: 'Construction work blocking road',
    metadata: {},
  },
];

export default function NavigationMapExample() {
  const handleNodeClick = (node: GraphNode) => {
    console.log('Node clicked:', node.name);
  };

  const handleEdgeClick = (edge: GraphEdge) => {
    console.log('Edge clicked:', edge.id);
  };

  return (
    <div className="h-96 w-full">
      <NavigationMap
        nodes={mockNodes}
        edges={mockEdges}
        currentPath={mockCurrentPath}
        dynamicEvents={mockDynamicEvents}
        onNodeClick={handleNodeClick}
        onEdgeClick={handleEdgeClick}
        selectedStartNode={mockNodes[0]}
        selectedEndNode={mockNodes[3]}
        isCalculating={false}
      />
    </div>
  );
}