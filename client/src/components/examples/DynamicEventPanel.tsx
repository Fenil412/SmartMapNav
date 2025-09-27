import { DynamicEventPanel } from '../DynamicEventPanel';
import { DynamicEvent } from '@shared/schema';

// Mock data for demonstration
const mockEvents: DynamicEvent[] = [
  {
    id: 'event1',
    type: 'traffic_jam',
    affectedEdgeId: 'edge1',
    affectedNodeId: null,
    impactFactor: 2.5,
    isActive: true,
    startTime: new Date(),
    endTime: new Date(Date.now() + 30 * 60000), // 30 minutes from now
    description: 'Heavy traffic on Market Street due to construction',
    metadata: { severity: 'medium', createdBy: 'user' },
  },
  {
    id: 'event2',
    type: 'road_closure',
    affectedEdgeId: 'edge3',
    affectedNodeId: null,
    impactFactor: 999,
    isActive: true,
    startTime: new Date(),
    endTime: new Date(Date.now() + 120 * 60000), // 2 hours from now
    description: 'Road closure for emergency repairs',
    metadata: { severity: 'high', createdBy: 'system' },
  },
  {
    id: 'event3',
    type: 'construction',
    affectedEdgeId: null,
    affectedNodeId: 'node2',
    impactFactor: 1.8,
    isActive: false,
    startTime: new Date(Date.now() - 60 * 60000), // Started 1 hour ago
    endTime: new Date(Date.now() + 180 * 60000), // 3 hours from now
    description: 'Scheduled construction work at intersection',
    metadata: { severity: 'low', createdBy: 'scheduler' },
  },
];

const mockAvailableEdges = ['edge1', 'edge2', 'edge3', 'edge4', 'edge5'];
const mockAvailableNodes = ['node1', 'node2', 'node3', 'node4', 'node5'];

export default function DynamicEventPanelExample() {
  const handleCreateEvent = (event: Partial<DynamicEvent>) => {
    console.log('Creating new event:', event);
  };

  const handleDeleteEvent = (eventId: string) => {
    console.log('Deleting event:', eventId);
  };

  const handleToggleEvent = (eventId: string, isActive: boolean) => {
    console.log('Toggling event:', eventId, 'to', isActive ? 'active' : 'inactive');
  };

  return (
    <div className="max-w-md">
      <DynamicEventPanel
        events={mockEvents}
        onCreateEvent={handleCreateEvent}
        onDeleteEvent={handleDeleteEvent}
        onToggleEvent={handleToggleEvent}
        availableEdges={mockAvailableEdges}
        availableNodes={mockAvailableNodes}
      />
    </div>
  );
}