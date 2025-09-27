import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { DynamicEvent } from '@shared/schema';
import { 
  Plus, 
  AlertTriangle, 
  Construction, 
  Zap, 
  Clock, 
  Trash2,
  Play,
  Pause,
  MapPin
} from 'lucide-react';

interface DynamicEventPanelProps {
  events: DynamicEvent[];
  onCreateEvent: (event: Partial<DynamicEvent>) => void;
  onDeleteEvent: (eventId: string) => void;
  onToggleEvent: (eventId: string, isActive: boolean) => void;
  availableEdges: string[];
  availableNodes: string[];
}

const eventTypes = [
  { value: 'traffic_jam', label: 'Traffic Jam', icon: AlertTriangle, color: 'text-yellow-600' },
  { value: 'road_closure', label: 'Road Closure', icon: Construction, color: 'text-red-600' },
  { value: 'construction', label: 'Construction', icon: Construction, color: 'text-orange-600' },
  { value: 'accident', label: 'Accident', icon: AlertTriangle, color: 'text-red-500' },
  { value: 'weather', label: 'Weather Event', icon: Zap, color: 'text-blue-600' },
];

export function DynamicEventPanel({
  events,
  onCreateEvent,
  onDeleteEvent,
  onToggleEvent,
  availableEdges,
  availableNodes
}: DynamicEventPanelProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newEvent, setNewEvent] = useState({
    type: 'traffic_jam',
    affectedEdgeId: '',
    affectedNodeId: '',
    impactFactor: [2.0],
    description: '',
    duration: [60], // minutes
  });

  const handleCreateEvent = () => {
    const event: Partial<DynamicEvent> = {
      type: newEvent.type,
      affectedEdgeId: newEvent.affectedEdgeId || null,
      affectedNodeId: newEvent.affectedNodeId || null,
      impactFactor: newEvent.impactFactor[0],
      description: newEvent.description,
      isActive: true,
      startTime: new Date(),
      endTime: new Date(Date.now() + newEvent.duration[0] * 60000),
      metadata: {
        createdBy: 'user',
        severity: newEvent.impactFactor[0] > 3 ? 'high' : newEvent.impactFactor[0] > 1.5 ? 'medium' : 'low'
      },
    };

    onCreateEvent(event);
    setIsCreating(false);
    setNewEvent({
      type: 'traffic_jam',
      affectedEdgeId: '',
      affectedNodeId: '',
      impactFactor: [2.0],
      description: '',
      duration: [60],
    });
  };

  const getEventTypeInfo = (type: string) => {
    return eventTypes.find(et => et.value === type) || eventTypes[0];
  };

  const formatTimeRemaining = (endTime: Date | null) => {
    if (!endTime) return 'Indefinite';
    const remaining = Math.max(0, new Date(endTime).getTime() - Date.now());
    const minutes = Math.floor(remaining / 60000);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div className="space-y-4" data-testid="dynamic-event-panel">
      {/* Create Event Button */}
      <Button 
        onClick={() => setIsCreating(true)} 
        className="w-full"
        disabled={isCreating}
        data-testid="button-create-event"
      >
        <Plus className="w-4 h-4 mr-2" />
        Add Dynamic Event
      </Button>

      {/* Create Event Form */}
      {isCreating && (
        <Card className="border-dashed">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Create New Event</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Event Type */}
            <div className="space-y-2">
              <Label>Event Type</Label>
              <Select value={newEvent.type} onValueChange={(value) => setNewEvent({...newEvent, type: value})}>
                <SelectTrigger data-testid="select-event-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {eventTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <Icon className={`w-4 h-4 ${type.color}`} />
                          {type.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Affected Location */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Affected Edge</Label>
                <Select 
                  value={newEvent.affectedEdgeId} 
                  onValueChange={(value) => setNewEvent({...newEvent, affectedEdgeId: value, affectedNodeId: ''})}
                >
                  <SelectTrigger data-testid="select-affected-edge">
                    <SelectValue placeholder="Select edge" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {availableEdges.map((edgeId) => (
                      <SelectItem key={edgeId} value={edgeId}>
                        Edge {edgeId.slice(0, 8)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Affected Node</Label>
                <Select 
                  value={newEvent.affectedNodeId} 
                  onValueChange={(value) => setNewEvent({...newEvent, affectedNodeId: value, affectedEdgeId: ''})}
                >
                  <SelectTrigger data-testid="select-affected-node">
                    <SelectValue placeholder="Select node" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {availableNodes.map((nodeId) => (
                      <SelectItem key={nodeId} value={nodeId}>
                        Node {nodeId.slice(0, 8)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Impact Factor */}
            <div className="space-y-2">
              <Label>Impact Factor</Label>
              <Slider
                value={newEvent.impactFactor}
                onValueChange={(value) => setNewEvent({...newEvent, impactFactor: value})}
                max={10.0}
                min={0.1}
                step={0.1}
                className="w-full"
                data-testid="slider-impact-factor"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0.1x (Faster)</span>
                <span className="font-medium">{newEvent.impactFactor[0].toFixed(1)}x</span>
                <span>10x (Much Slower)</span>
              </div>
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <Label>Duration (minutes)</Label>
              <Slider
                value={newEvent.duration}
                onValueChange={(value) => setNewEvent({...newEvent, duration: value})}
                max={480}
                min={5}
                step={5}
                className="w-full"
                data-testid="slider-duration"
              />
              <div className="text-xs text-muted-foreground">
                {newEvent.duration[0]} minutes ({Math.floor(newEvent.duration[0] / 60)}h {newEvent.duration[0] % 60}m)
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="event-description">Description</Label>
              <Textarea
                id="event-description"
                placeholder="Describe the event..."
                value={newEvent.description}
                onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                className="resize-none"
                rows={2}
                data-testid="textarea-description"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <Button onClick={handleCreateEvent} size="sm" data-testid="button-confirm-create">
                Create Event
              </Button>
              <Button 
                onClick={() => setIsCreating(false)} 
                variant="outline" 
                size="sm"
                data-testid="button-cancel-create"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Events List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Active Events ({events.filter(e => e.isActive).length})</h3>
          {events.length > 0 && (
            <Badge variant="outline" className="text-xs">
              {events.length} total
            </Badge>
          )}
        </div>

        {events.length === 0 ? (
          <Card className="p-6 text-center">
            <div className="text-muted-foreground">
              <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No dynamic events active</p>
              <p className="text-sm">Create events to simulate traffic conditions</p>
            </div>
          </Card>
        ) : (
          events.map((event) => {
            const eventInfo = getEventTypeInfo(event.type);
            const EventIcon = eventInfo.icon;
            
            return (
              <Card key={event.id} className={`${event.isActive ? 'border-l-4 border-l-primary' : 'opacity-60'}`}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <EventIcon className={`w-4 h-4 ${eventInfo.color}`} />
                      <span className="font-medium">{eventInfo.label}</span>
                      <Badge variant={event.isActive ? 'default' : 'secondary'} className="text-xs">
                        {event.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onToggleEvent(event.id, !event.isActive)}
                        className="h-6 w-6"
                        data-testid={`button-toggle-${event.id}`}
                      >
                        {event.isActive ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDeleteEvent(event.id)}
                        className="h-6 w-6 text-destructive hover:text-destructive"
                        data-testid={`button-delete-${event.id}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    {event.description && (
                      <p className="text-muted-foreground">{event.description}</p>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <span>Impact: {event.impactFactor}x delay</span>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {formatTimeRemaining(event.endTime)}
                      </div>
                    </div>

                    {(event.affectedEdgeId || event.affectedNodeId) && (
                      <div className="text-xs text-muted-foreground">
                        Affects: {event.affectedEdgeId ? `Edge ${event.affectedEdgeId.slice(0, 8)}` : 
                                 event.affectedNodeId ? `Node ${event.affectedNodeId.slice(0, 8)}` : 'Unknown'}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Quick Actions */}
      {events.length > 0 && (
        <>
          <Separator />
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => events.forEach(e => e.isActive && onToggleEvent(e.id, false))}
              className="flex-1"
              data-testid="button-pause-all"
            >
              <Pause className="w-3 h-3 mr-1" />
              Pause All
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => events.forEach(e => !e.isActive && onToggleEvent(e.id, true))}
              className="flex-1"
              data-testid="button-resume-all"
            >
              <Play className="w-3 h-3 mr-1" />
              Resume All
            </Button>
          </div>
        </>
      )}
    </div>
  );
}