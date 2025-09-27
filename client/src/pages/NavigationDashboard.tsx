import { useState, useEffect } from 'react';
import { NavigationMap } from '@/components/NavigationMap';
import { AlgorithmPanel } from '@/components/AlgorithmPanel';
import { DynamicEventPanel } from '@/components/DynamicEventPanel';
import { RoutePlanningPanel } from '@/components/RoutePlanningPanel';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { 
  GraphNode, 
  GraphEdge, 
  PathfindingResult, 
  DynamicEvent, 
  AlgorithmMetrics 
} from '@shared/schema';
import { 
  Menu, 
  Navigation, 
  Settings, 
  Zap, 
  BarChart3, 
  MapPin,
  Route,
  Activity,
  Layers
} from 'lucide-react';

// Mock data for the Smart Navigation System demonstration
const mockNodes: GraphNode[] = [
  { id: 'node1', lat: 37.7749, lng: -122.4194, name: 'Union Square', type: 'landmark' },
  { id: 'node2', lat: 37.7849, lng: -122.4094, name: 'Chinatown Gate', type: 'landmark' },
  { id: 'node3', lat: 37.7649, lng: -122.4294, name: 'Mission District', type: 'landmark' },
  { id: 'node4', lat: 37.7949, lng: -122.3994, name: 'Financial District', type: 'intersection' },
  { id: 'node5', lat: 37.7549, lng: -122.4394, name: 'Castro Theater', type: 'poi' },
  { id: 'node6', lat: 37.8049, lng: -122.4294, name: 'Nob Hill', type: 'landmark' },
  { id: 'node7', lat: 37.7899, lng: -122.4194, name: 'North Beach', type: 'landmark' },
  { id: 'node8', lat: 37.7599, lng: -122.4094, name: 'SOMA District', type: 'intersection' },
];

const mockEdges: GraphEdge[] = [
  { id: 'edge1', from: 'node1', to: 'node2', weight: 5.2, distance: 1.2, roadType: 'street', isActive: true },
  { id: 'edge2', from: 'node2', to: 'node4', weight: 3.8, distance: 0.8, roadType: 'highway', isActive: true },
  { id: 'edge3', from: 'node1', to: 'node3', weight: 7.1, distance: 1.5, roadType: 'street', isActive: true },
  { id: 'edge4', from: 'node3', to: 'node5', weight: 4.3, distance: 1.0, roadType: 'path', isActive: true },
  { id: 'edge5', from: 'node4', to: 'node6', weight: 6.2, distance: 1.4, roadType: 'street', isActive: true },
  { id: 'edge6', from: 'node6', to: 'node7', weight: 3.1, distance: 0.7, roadType: 'street', isActive: true },
  { id: 'edge7', from: 'node1', to: 'node8', weight: 4.8, distance: 1.1, roadType: 'highway', isActive: true },
  { id: 'edge8', from: 'node8', to: 'node5', weight: 5.5, distance: 1.3, roadType: 'street', isActive: true },
];

export default function NavigationDashboard() {
  const [selectedStartNode, setSelectedStartNode] = useState<GraphNode | undefined>(mockNodes[0]);
  const [selectedEndNode, setSelectedEndNode] = useState<GraphNode | undefined>(mockNodes[3]);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('astar');
  const [currentRoute, setCurrentRoute] = useState<PathfindingResult | undefined>();
  const [dynamicEvents, setDynamicEvents] = useState<DynamicEvent[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);
  const [algorithmMetrics, setAlgorithmMetrics] = useState<AlgorithmMetrics | undefined>();
  const [algorithmResults, setAlgorithmResults] = useState<PathfindingResult[]>([]);
  const [activeTab, setActiveTab] = useState('route');

  // Simulate route calculation
  const handleRouteRequest = async (startNodeId: string, endNodeId: string, algorithm: string) => {
    setIsCalculating(true);
    setSelectedAlgorithm(algorithm);
    
    // Simulate calculation delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
    const mockResult: PathfindingResult = {
      path: [startNodeId, mockNodes[Math.floor(Math.random() * mockNodes.length)].id, endNodeId],
      totalWeight: 8.5 + Math.random() * 10,
      totalDistance: 2.1 + Math.random() * 3,
      algorithm,
      computationTime: 15 + Math.floor(Math.random() * 50),
      nodesVisited: 8 + Math.floor(Math.random() * 20),
      pathFound: true,
    };

    const mockMetrics: AlgorithmMetrics = {
      algorithm,
      executionTime: mockResult.computationTime,
      nodesVisited: mockResult.nodesVisited,
      pathLength: mockResult.totalDistance,
      memoryUsed: 512 * 1024 + Math.random() * 1024 * 1024,
    };

    setCurrentRoute(mockResult);
    setAlgorithmMetrics(mockMetrics);
    setAlgorithmResults(prev => {
      const filtered = prev.filter(r => r.algorithm !== algorithm);
      return [...filtered, mockResult].slice(-3); // Keep last 3 results
    });
    setIsCalculating(false);
  };

  const handleNodeClick = (node: GraphNode) => {
    console.log('Node clicked:', node.name);
    if (!selectedStartNode) {
      setSelectedStartNode(node);
    } else if (!selectedEndNode || selectedStartNode.id === node.id) {
      setSelectedEndNode(node);
    } else {
      setSelectedStartNode(node);
      setSelectedEndNode(undefined);
    }
  };

  const handleEdgeClick = (edge: GraphEdge) => {
    console.log('Edge clicked:', edge.id);
  };

  const handleCreateEvent = (event: Partial<DynamicEvent>) => {
    const newEvent: DynamicEvent = {
      id: `event_${Date.now()}`,
      type: event.type || 'traffic_jam',
      affectedEdgeId: event.affectedEdgeId || null,
      affectedNodeId: event.affectedNodeId || null,
      impactFactor: event.impactFactor || 1.0,
      isActive: true,
      startTime: new Date(),
      endTime: event.endTime || null,
      description: event.description || '',
      metadata: event.metadata || {},
    };
    
    setDynamicEvents(prev => [...prev, newEvent]);
    console.log('Created dynamic event:', newEvent);
  };

  const handleDeleteEvent = (eventId: string) => {
    setDynamicEvents(prev => prev.filter(e => e.id !== eventId));
    console.log('Deleted event:', eventId);
  };

  const handleToggleEvent = (eventId: string, isActive: boolean) => {
    setDynamicEvents(prev => 
      prev.map(e => e.id === eventId ? { ...e, isActive } : e)
    );
    console.log('Toggled event:', eventId, 'to', isActive ? 'active' : 'inactive');
  };

  const handleStartCalculation = () => {
    if (selectedStartNode && selectedEndNode) {
      handleRouteRequest(selectedStartNode.id, selectedEndNode.id, selectedAlgorithm);
    }
  };

  const handleStopCalculation = () => {
    setIsCalculating(false);
  };

  const handleReset = () => {
    setCurrentRoute(undefined);
    setAlgorithmMetrics(undefined);
    setIsCalculating(false);
  };

  const handleClearRoute = () => {
    setCurrentRoute(undefined);
    setAlgorithmMetrics(undefined);
  };

  const handleAlgorithmChange = (algorithm: string) => {
    setSelectedAlgorithm(algorithm);
  };

  const activeEventsCount = dynamicEvents.filter(e => e.isActive).length;

  return (
    <div className="h-screen flex flex-col bg-background" data-testid="navigation-dashboard">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Navigation className="w-6 h-6 text-primary" />
            <div>
              <h1 className="text-xl font-semibold">Smart Navigation System</h1>
              <p className="text-sm text-muted-foreground">
                Advanced Graph Algorithms • Real-time Dynamic Routing
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Status Indicators */}
            {currentRoute && (
              <Badge variant="outline" className="flex items-center gap-1">
                <Route className="w-3 h-3" />
                {currentRoute.algorithm.toUpperCase()}
              </Badge>
            )}
            {activeEventsCount > 0 && (
              <Badge variant="destructive" className="flex items-center gap-1">
                <Zap className="w-3 h-3" />
                {activeEventsCount} Events
              </Badge>
            )}
            {isCalculating && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Activity className="w-3 h-3 animate-pulse" />
                Computing...
              </Badge>
            )}
            
            <ThemeToggle />
            
            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-4 h-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80">
                <SheetHeader>
                  <SheetTitle>Navigation Controls</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="route">Route</TabsTrigger>
                      <TabsTrigger value="algorithm">Algorithm</TabsTrigger>
                      <TabsTrigger value="events">Events</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="route" className="mt-4">
                      <RoutePlanningPanel
                        availableNodes={mockNodes}
                        onRouteRequest={handleRouteRequest}
                        currentRoute={currentRoute}
                        isCalculating={isCalculating}
                        selectedStartNode={selectedStartNode}
                        selectedEndNode={selectedEndNode}
                        onClearRoute={handleClearRoute}
                      />
                    </TabsContent>
                    
                    <TabsContent value="algorithm" className="mt-4">
                      <AlgorithmPanel
                        availableAlgorithms={['dijkstra', 'astar', 'dstar_lite', 'contraction_hierarchies']}
                        selectedAlgorithm={selectedAlgorithm}
                        onAlgorithmChange={handleAlgorithmChange}
                        currentMetrics={algorithmMetrics}
                        isRunning={isCalculating}
                        onStartCalculation={handleStartCalculation}
                        onStopCalculation={handleStopCalculation}
                        onReset={handleReset}
                        algorithmResults={algorithmResults}
                      />
                    </TabsContent>
                    
                    <TabsContent value="events" className="mt-4">
                      <DynamicEventPanel
                        events={dynamicEvents}
                        onCreateEvent={handleCreateEvent}
                        onDeleteEvent={handleDeleteEvent}
                        onToggleEvent={handleToggleEvent}
                        availableEdges={mockEdges.map(e => e.id)}
                        availableNodes={mockNodes.map(n => n.id)}
                      />
                    </TabsContent>
                  </Tabs>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Map Area */}
        <div className="flex-1 relative">
          <NavigationMap
            nodes={mockNodes}
            edges={mockEdges}
            currentPath={currentRoute}
            dynamicEvents={dynamicEvents}
            onNodeClick={handleNodeClick}
            onEdgeClick={handleEdgeClick}
            selectedStartNode={selectedStartNode}
            selectedEndNode={selectedEndNode}
            isCalculating={isCalculating}
          />
        </div>

        {/* Sidebar - Desktop Only */}
        <div className="hidden md:flex w-80 border-l bg-card">
          <div className="flex-1 flex flex-col">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
              <div className="border-b p-3">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="route" className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    Route
                  </TabsTrigger>
                  <TabsTrigger value="algorithm" className="flex items-center gap-1">
                    <BarChart3 className="w-3 h-3" />
                    Algorithm
                  </TabsTrigger>
                  <TabsTrigger value="events" className="flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    Events
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <div className="flex-1 overflow-y-auto">
                <TabsContent value="route" className="p-4 mt-0">
                  <RoutePlanningPanel
                    availableNodes={mockNodes}
                    onRouteRequest={handleRouteRequest}
                    currentRoute={currentRoute}
                    isCalculating={isCalculating}
                    selectedStartNode={selectedStartNode}
                    selectedEndNode={selectedEndNode}
                    onClearRoute={handleClearRoute}
                  />
                </TabsContent>
                
                <TabsContent value="algorithm" className="p-4 mt-0">
                  <AlgorithmPanel
                    availableAlgorithms={['dijkstra', 'astar', 'dstar_lite', 'contraction_hierarchies']}
                    selectedAlgorithm={selectedAlgorithm}
                    onAlgorithmChange={handleAlgorithmChange}
                    currentMetrics={algorithmMetrics}
                    isRunning={isCalculating}
                    onStartCalculation={handleStartCalculation}
                    onStopCalculation={handleStopCalculation}
                    onReset={handleReset}
                    algorithmResults={algorithmResults}
                  />
                </TabsContent>
                
                <TabsContent value="events" className="p-4 mt-0">
                  <DynamicEventPanel
                    events={dynamicEvents}
                    onCreateEvent={handleCreateEvent}
                    onDeleteEvent={handleDeleteEvent}
                    onToggleEvent={handleToggleEvent}
                    availableEdges={mockEdges.map(e => e.id)}
                    availableNodes={mockNodes.map(n => n.id)}
                  />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Footer Status Bar */}
      <footer className="border-t bg-card px-4 py-2">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              <span>{mockNodes.length} nodes</span>
            </div>
            <div className="flex items-center gap-1">
              <Route className="w-3 h-3" />
              <span>{mockEdges.length} edges</span>
            </div>
            {currentRoute && (
              <div className="flex items-center gap-1">
                <Navigation className="w-3 h-3 text-primary" />
                <span>{currentRoute.totalDistance.toFixed(1)}km route</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Layers className="w-3 h-3" />
            <span>Smart Navigation System v1.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}