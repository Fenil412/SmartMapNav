import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlgorithmMetrics, PathfindingResult } from '@shared/schema';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Settings, 
  BarChart3, 
  Timer, 
  MapPin, 
  Zap,
  Brain,
  Route,
  Target
} from 'lucide-react';

interface AlgorithmPanelProps {
  availableAlgorithms: string[];
  selectedAlgorithm: string;
  onAlgorithmChange: (algorithm: string) => void;
  currentMetrics?: AlgorithmMetrics;
  isRunning: boolean;
  onStartCalculation: () => void;
  onStopCalculation: () => void;
  onReset: () => void;
  algorithmResults: PathfindingResult[];
}

const algorithmInfo = {
  dijkstra: {
    name: "Dijkstra's Algorithm",
    description: "Guaranteed shortest path, explores all directions equally",
    complexity: "O((V + E) log V)",
    icon: Route,
    color: "text-blue-600"
  },
  astar: {
    name: "A* Search",
    description: "Heuristic-guided search, faster than Dijkstra",
    complexity: "O(b^d)",
    icon: Target,
    color: "text-green-600"
  },
  dstar_lite: {
    name: "D* Lite",
    description: "Dynamic pathfinding for real-time updates",
    complexity: "O(log V) per update",
    icon: Zap,
    color: "text-yellow-600"
  },
  contraction_hierarchies: {
    name: "Contraction Hierarchies",
    description: "Ultra-fast queries after preprocessing",
    complexity: "O(log² V) query",
    icon: Brain,
    color: "text-purple-600"
  }
};

export function AlgorithmPanel({
  availableAlgorithms,
  selectedAlgorithm,
  onAlgorithmChange,
  currentMetrics,
  isRunning,
  onStartCalculation,
  onStopCalculation,
  onReset,
  algorithmResults
}: AlgorithmPanelProps) {
  const [visualizationSpeed, setVisualizationSpeed] = useState([50]);
  const [showSteps, setShowSteps] = useState(true);
  const [avoidHighways, setAvoidHighways] = useState(false);
  const [heuristicWeight, setHeuristicWeight] = useState([1.0]);

  const currentAlgo = algorithmInfo[selectedAlgorithm as keyof typeof algorithmInfo];
  const AlgorithmIcon = currentAlgo?.icon || Route;

  return (
    <div className="w-full space-y-4" data-testid="algorithm-panel">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Algorithm Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Algorithm Selection */}
          <div className="space-y-2">
            <Label htmlFor="algorithm-select">Select Algorithm</Label>
            <Select value={selectedAlgorithm} onValueChange={onAlgorithmChange}>
              <SelectTrigger data-testid="algorithm-select">
                <SelectValue placeholder="Choose algorithm" />
              </SelectTrigger>
              <SelectContent>
                {availableAlgorithms.map((algo) => {
                  const info = algorithmInfo[algo as keyof typeof algorithmInfo];
                  const Icon = info?.icon || Route;
                  return (
                    <SelectItem key={algo} value={algo}>
                      <div className="flex items-center gap-2">
                        <Icon className={`w-4 h-4 ${info?.color || 'text-gray-600'}`} />
                        {info?.name || algo}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Current Algorithm Info */}
          {currentAlgo && (
            <div className="p-3 bg-muted rounded-md">
              <div className="flex items-center gap-2 mb-2">
                <AlgorithmIcon className={`w-4 h-4 ${currentAlgo.color}`} />
                <span className="font-medium">{currentAlgo.name}</span>
                <Badge variant="outline">{currentAlgo.complexity}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{currentAlgo.description}</p>
            </div>
          )}

          {/* Algorithm Parameters */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="show-steps">Show Step-by-Step</Label>
              <Switch
                id="show-steps"
                checked={showSteps}
                onCheckedChange={setShowSteps}
                data-testid="switch-show-steps"
              />
            </div>

            <div className="space-y-2">
              <Label>Visualization Speed</Label>
              <Slider
                value={visualizationSpeed}
                onValueChange={setVisualizationSpeed}
                max={100}
                min={1}
                step={1}
                className="w-full"
                data-testid="slider-speed"
              />
              <div className="text-xs text-muted-foreground">
                Speed: {visualizationSpeed[0]}%
              </div>
            </div>

            {selectedAlgorithm === 'astar' && (
              <div className="space-y-2">
                <Label>Heuristic Weight</Label>
                <Slider
                  value={heuristicWeight}
                  onValueChange={setHeuristicWeight}
                  max={3.0}
                  min={0.1}
                  step={0.1}
                  className="w-full"
                  data-testid="slider-heuristic"
                />
                <div className="text-xs text-muted-foreground">
                  Weight: {heuristicWeight[0].toFixed(1)}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <Label htmlFor="avoid-highways">Avoid Highways</Label>
              <Switch
                id="avoid-highways"
                checked={avoidHighways}
                onCheckedChange={setAvoidHighways}
                data-testid="switch-avoid-highways"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Control Buttons */}
      <div className="flex gap-2">
        {!isRunning ? (
          <Button 
            onClick={onStartCalculation} 
            className="flex-1"
            data-testid="button-start-calculation"
          >
            <Play className="w-4 h-4 mr-2" />
            Calculate Route
          </Button>
        ) : (
          <Button 
            onClick={onStopCalculation} 
            variant="destructive" 
            className="flex-1"
            data-testid="button-stop-calculation"
          >
            <Pause className="w-4 h-4 mr-2" />
            Stop
          </Button>
        )}
        <Button 
          onClick={onReset} 
          variant="outline"
          data-testid="button-reset"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      {/* Real-time Metrics */}
      {(currentMetrics || isRunning) && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {isRunning && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Calculating...</span>
                  <span className="text-muted-foreground">
                    {currentMetrics?.nodesVisited || 0} nodes visited
                  </span>
                </div>
                <Progress value={65} className="w-full" />
              </div>
            )}

            {currentMetrics && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-sm">
                    <Timer className="w-3 h-3" />
                    Execution Time
                  </div>
                  <div className="text-lg font-mono">
                    {currentMetrics.executionTime}ms
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-sm">
                    <MapPin className="w-3 h-3" />
                    Nodes Visited
                  </div>
                  <div className="text-lg font-mono">
                    {currentMetrics.nodesVisited}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-sm">Path Length</div>
                  <div className="text-lg font-mono">
                    {currentMetrics.pathLength.toFixed(2)} km
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-sm">Memory Used</div>
                  <div className="text-lg font-mono">
                    {(currentMetrics.memoryUsed / 1024).toFixed(1)} MB
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Algorithm Comparison */}
      {algorithmResults.length > 1 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Algorithm Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="performance" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="performance">Performance</TabsTrigger>
                <TabsTrigger value="results">Results</TabsTrigger>
              </TabsList>
              
              <TabsContent value="performance" className="space-y-3 mt-3">
                {algorithmResults.map((result) => (
                  <div key={result.algorithm} className="flex justify-between items-center p-2 border rounded">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{result.algorithm.toUpperCase()}</Badge>
                      <span className="text-sm">{result.computationTime}ms</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {result.nodesVisited} nodes
                    </div>
                  </div>
                ))}
              </TabsContent>
              
              <TabsContent value="results" className="space-y-3 mt-3">
                {algorithmResults.map((result) => (
                  <div key={result.algorithm} className="space-y-2 p-2 border rounded">
                    <div className="flex justify-between">
                      <Badge variant="outline">{result.algorithm.toUpperCase()}</Badge>
                      <span className="text-sm font-mono">
                        {result.totalDistance.toFixed(2)} km
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Path: {result.path.length} nodes
                    </div>
                  </div>
                ))}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}