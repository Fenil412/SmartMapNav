import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { GraphNode, PathfindingResult } from '@shared/schema';
import { 
  MapPin, 
  Navigation, 
  Route, 
  Target, 
  Clock, 
  Ruler, 
  RotateCcw,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

interface RoutePlanningPanelProps {
  availableNodes: GraphNode[];
  onRouteRequest: (startNodeId: string, endNodeId: string, algorithm: string) => void;
  currentRoute?: PathfindingResult;
  isCalculating: boolean;
  selectedStartNode?: GraphNode;
  selectedEndNode?: GraphNode;
  onClearRoute: () => void;
}

export function RoutePlanningPanel({
  availableNodes,
  onRouteRequest,
  currentRoute,
  isCalculating,
  selectedStartNode,
  selectedEndNode,
  onClearRoute
}: RoutePlanningPanelProps) {
  const [startNodeId, setStartNodeId] = useState(selectedStartNode?.id || '');
  const [endNodeId, setEndNodeId] = useState(selectedEndNode?.id || '');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('astar');

  const handlePlanRoute = () => {
    if (startNodeId && endNodeId && startNodeId !== endNodeId) {
      onRouteRequest(startNodeId, endNodeId, selectedAlgorithm);
    }
  };

  const handleSwapNodes = () => {
    const temp = startNodeId;
    setStartNodeId(endNodeId);
    setEndNodeId(temp);
  };

  const canPlanRoute = startNodeId && endNodeId && startNodeId !== endNodeId && !isCalculating;

  const getNodeDisplayName = (node: GraphNode) => {
    return node.name || `${node.type} (${node.id.slice(0, 8)})`;
  };

  return (
    <div className="space-y-4" data-testid="route-planning-panel">
      {/* Route Planning Form */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Navigation className="w-5 h-5" />
            Route Planning
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Start Location */}
          <div className="space-y-2">
            <Label htmlFor="start-node">Start Location</Label>
            <Select value={startNodeId} onValueChange={setStartNodeId}>
              <SelectTrigger id="start-node" data-testid="select-start-node">
                <SelectValue placeholder="Select starting point" />
              </SelectTrigger>
              <SelectContent>
                {availableNodes.map((node) => (
                  <SelectItem key={node.id} value={node.id}>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3 h-3 text-green-600" />
                      {getNodeDisplayName(node)}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSwapNodes}
              disabled={!startNodeId || !endNodeId}
              data-testid="button-swap-nodes"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>

          {/* End Location */}
          <div className="space-y-2">
            <Label htmlFor="end-node">Destination</Label>
            <Select value={endNodeId} onValueChange={setEndNodeId}>
              <SelectTrigger id="end-node" data-testid="select-end-node">
                <SelectValue placeholder="Select destination" />
              </SelectTrigger>
              <SelectContent>
                {availableNodes.map((node) => (
                  <SelectItem key={node.id} value={node.id}>
                    <div className="flex items-center gap-2">
                      <Target className="w-3 h-3 text-red-600" />
                      {getNodeDisplayName(node)}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Algorithm Selection */}
          <div className="space-y-2">
            <Label htmlFor="algorithm">Pathfinding Algorithm</Label>
            <Select value={selectedAlgorithm} onValueChange={setSelectedAlgorithm}>
              <SelectTrigger id="algorithm" data-testid="select-algorithm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dijkstra">
                  <div className="flex flex-col">
                    <span>Dijkstra's Algorithm</span>
                    <span className="text-xs text-muted-foreground">Guaranteed shortest path</span>
                  </div>
                </SelectItem>
                <SelectItem value="astar">
                  <div className="flex flex-col">
                    <span>A* Search</span>
                    <span className="text-xs text-muted-foreground">Heuristic-guided, faster</span>
                  </div>
                </SelectItem>
                <SelectItem value="dstar_lite">
                  <div className="flex flex-col">
                    <span>D* Lite</span>
                    <span className="text-xs text-muted-foreground">Dynamic re-planning</span>
                  </div>
                </SelectItem>
                <SelectItem value="contraction_hierarchies">
                  <div className="flex flex-col">
                    <span>Contraction Hierarchies</span>
                    <span className="text-xs text-muted-foreground">Ultra-fast queries</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Plan Route Button */}
          <div className="flex gap-2 pt-2">
            <Button
              onClick={handlePlanRoute}
              disabled={!canPlanRoute}
              className="flex-1"
              data-testid="button-plan-route"
            >
              {isCalculating ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                  Calculating...
                </>
              ) : (
                <>
                  <Route className="w-4 h-4 mr-2" />
                  Plan Route
                </>
              )}
            </Button>
            {currentRoute && (
              <Button
                onClick={onClearRoute}
                variant="outline"
                data-testid="button-clear-route"
              >
                Clear
              </Button>
            )}
          </div>

          {/* Route Preview */}
          {(startNodeId && endNodeId && startNodeId !== endNodeId) && (
            <div className="mt-3 p-3 bg-muted rounded-md">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3 h-3 text-green-600" />
                  <span className="truncate">
                    {availableNodes.find(n => n.id === startNodeId)?.name || 'Start'}
                  </span>
                </div>
                <ArrowRight className="w-3 h-3 text-muted-foreground" />
                <div className="flex items-center gap-2">
                  <Target className="w-3 h-3 text-red-600" />
                  <span className="truncate">
                    {availableNodes.find(n => n.id === endNodeId)?.name || 'End'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Current Route Information */}
      {currentRoute && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Route Found
              <Badge variant="outline" className="ml-auto">
                {currentRoute.algorithm.toUpperCase()}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Route Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Ruler className="w-3 h-3" />
                  Distance
                </div>
                <div className="text-lg font-mono">
                  {currentRoute.totalDistance.toFixed(2)} km
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  Est. Time
                </div>
                <div className="text-lg font-mono">
                  {Math.round(currentRoute.totalWeight)} min
                </div>
              </div>
            </div>

            <Separator />

            {/* Algorithm Performance */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Algorithm Performance</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Computation: </span>
                  <span className="font-mono">{currentRoute.computationTime}ms</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Nodes visited: </span>
                  <span className="font-mono">{currentRoute.nodesVisited}</span>
                </div>
              </div>
            </div>

            {/* Route Path */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Route Path</h4>
              <div className="max-h-24 overflow-y-auto">
                <div className="flex flex-wrap gap-1">
                  {currentRoute.path.map((nodeId, index) => (
                    <div key={nodeId} className="flex items-center">
                      <Badge variant="secondary" className="text-xs">
                        {availableNodes.find(n => n.id === nodeId)?.name || nodeId.slice(0, 6)}
                      </Badge>
                      {index < currentRoute.path.length - 1 && (
                        <ArrowRight className="w-3 h-3 mx-1 text-muted-foreground" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Route Status */}
            <div className="flex items-center justify-between p-2 bg-green-50 dark:bg-green-950 rounded-md">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-800 dark:text-green-200">
                  Optimal route found
                </span>
              </div>
              <Badge variant="outline" className="text-green-700 border-green-300">
                {currentRoute.path.length} steps
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Route Options */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Quick Routes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {availableNodes.slice(0, 3).map((startNode, idx) => 
            availableNodes.slice(idx + 1, idx + 2).map((endNode) => (
              <Button
                key={`${startNode.id}-${endNode.id}`}
                variant="outline"
                size="sm"
                onClick={() => {
                  setStartNodeId(startNode.id);
                  setEndNodeId(endNode.id);
                }}
                className="w-full justify-start"
                data-testid={`button-quick-route-${idx}`}
              >
                <div className="flex items-center gap-2 w-full">
                  <MapPin className="w-3 h-3 text-green-600" />
                  <span className="truncate">{startNode.name || 'Start'}</span>
                  <ArrowRight className="w-3 h-3 text-muted-foreground mx-1" />
                  <Target className="w-3 h-3 text-red-600" />
                  <span className="truncate">{endNode.name || 'End'}</span>
                </div>
              </Button>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}