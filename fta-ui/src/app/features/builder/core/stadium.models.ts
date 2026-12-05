export interface Stadium {
  id: string;
  name: string;
  city: string;
  capacity: number;
  builderId?: string | null;
  teamId?: string | null;
}

export interface StadiumRequest {
  name: string;
  city: string;
  capacity: number;
  builderId?: string | null;
  teamId?: string | null;
}

export type OperationStatus = "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
export type OperationType =
  | "FOUNDATION_INSPECTION" | "STAND_CONSTRUCTION" | "ROOF_INSTALLATION" | "STRUCTURAL_REPAIR"
  | "LOAD_BEARING_ASSESSMENT" | "GRASS_INSTALLATION" | "HYBRID_TURF_INSTALLATION"
  | "SYNTHETIC_SURFACE_INSTALLATION" | "TURF_MAINTENANCE" | "SURFACE_REPLACEMENT"
  | "IRRIGATION_SYSTEM_INSTALL" | "DRAINAGE_SYSTEM_INSTALL" | "WATERPROOFING"
  | "DRAINAGE_MAINTENANCE" | "FLOODLIGHT_INSTALLATION" | "SCOREBOARD_INSTALLATION"
  | "LIGHTING_UPGRADE" | "ELECTRICAL_MAINTENANCE" | "SAFETY_AUDIT" | "ACCESSIBILITY_UPGRADE"
  | "EMERGENCY_EXIT_INSTALLATION" | "CROWD_CONTROL_SETUP" | "FIRE_SAFETY_INSPECTION"
  | "BUDGET_PLANNING" | "SCHEDULE_MANAGEMENT" | "CONTRACTOR_SUPERVISION"
  | "PROGRESS_REPORTING" | "COST_ESTIMATION" | "FIFA_COMPLIANCE_AUDIT"
  | "UEFA_COMPLIANCE_AUDIT" | "LOCAL_CODE_INSPECTION" | "CERTIFICATION_RENEWAL"
  | "PERMIT_ACQUISITION" | "SMART_TECH_INTEGRATION" | "RETRACTABLE_ROOF_INSTALL"
  | "VAR_SYSTEM_SETUP" | "DIGITAL_INFRASTRUCTURE_UPGRADE" | "SOLAR_PANEL_INSTALLATION"
  | "RAINWATER_HARVESTING_SETUP" | "LEED_CERTIFICATION_PROCESS" | "ENERGY_EFFICIENCY_AUDIT"
  | "WASTE_MANAGEMENT_SETUP";

export interface Operation {
  id: string;
  stadiumId: string;
  name: string;
  description?: string | null;
  type: OperationType;
  startTime: string;
  endTime: string;
  status: OperationStatus;
}

export interface OperationRequest {
  name: string;
  description?: string;
  type: OperationType;
  startTime: string;
  endTime: string;
}

export interface OperationVerification {
  stadiumId: string;
  totalOperations: number;
  planned: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  overlappingOperationIds: string[];
  readyForUse: boolean;
  message: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
