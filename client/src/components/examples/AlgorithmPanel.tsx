import { AlgorithmPanel } from '../AlgorithmPanel';
import { AlgorithmMetrics, PathfindingResult } from '@shared/schema';

// Mock data for demonstration
const mockMetrics: AlgorithmMetrics = {
  algorithm: 'astar',
  executionTime: 24,
  nodesVisited: 12,
  pathLength: 2.5,
  memoryUsed: 1024 * 512, // 512 KB
};

const mockResults: PathfindingResult[] = [
  {
    path: ['node1', 'node2', 'node4'],
    totalWeight: 9.0,
    totalDistance: 2.0,
    algorithm: 'astar',
    computationTime: 24,
    nodesVisited: 12,
    pathFound: true,
  },
  {
    path: ['node1', 'node3', 'node4'],
    totalWeight: 11.2,
    totalDistance: 2.3,
    algorithm: 'dijkstra',
    computationTime: 38,
    nodesVisited: 18,
    pathFound: true,
  },
  {
    path: ['node1', 'node2', 'node4'],
    totalWeight: 9.1,
    totalDistance: 2.0,
    algorithm: 'dstar_lite',
    computationTime: 15,
    nodesVisited: 8,
    pathFound: true,
  },
];

export default function AlgorithmPanelExample() {
  const handleAlgorithmChange = (algorithm: string) => {
    console.log('Algorithm changed to:', algorithm);
  };

  const handleStartCalculation = () => {
    console.log('Starting pathfinding calculation');
  };

  const handleStopCalculation = () => {
    console.log('Stopping calculation');
  };

  const handleReset = () => {
    console.log('Resetting algorithm state');
  };

  return (
    <div className="max-w-md">
      <AlgorithmPanel
        availableAlgorithms={['dijkstra', 'astar', 'dstar_lite', 'contraction_hierarchies']}
        selectedAlgorithm="astar"
        onAlgorithmChange={handleAlgorithmChange}
        currentMetrics={mockMetrics}
        isRunning={false}
        onStartCalculation={handleStartCalculation}
        onStopCalculation={handleStopCalculation}
        onReset={handleReset}
        algorithmResults={mockResults}
      />
    </div>
  );
}