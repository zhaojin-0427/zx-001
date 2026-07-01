export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Booth {
  id: string;
  name: string;
  position: Position;
  size: Size;
  description?: string;
}

export interface TimeSlot {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  isPeak: boolean;
}

export interface Member {
  id: string;
  name: string;
  phone?: string;
  role?: string;
}

export interface SupplyPoint {
  id: string;
  name: string;
  position: Position;
  type: 'water' | 'power' | 'storage' | 'trash';
}

export type CanvasElementType = 'booth' | 'entrance' | 'guide_sign' | 'congestion_zone' | 'supply_point';

export interface CanvasElement {
  id: string;
  type: CanvasElementType;
  position: Position;
  size: Size;
  label: string;
  relatedId?: string;
}

export interface Schedule {
  id: string;
  timeSlotId: string;
  memberId: string;
  positionId: string;
  positionType: CanvasElementType;
}

export interface Plan {
  id: string;
  name: string;
  isActive: boolean;
  canvasElements: CanvasElement[];
  schedules: Schedule[];
}

export interface ProjectData {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  booths: Booth[];
  timeSlots: TimeSlot[];
  members: Member[];
  supplyPoints: SupplyPoint[];
  plans: Plan[];
  currentPlanId: string;
}

export interface Conflict {
  id: string;
  type: 'duplicate_member' | 'out_of_bounds' | 'missing_field';
  message: string;
  details: Record<string, unknown>;
}

export interface HistoryState {
  projectData: ProjectData;
  timestamp: number;
}
