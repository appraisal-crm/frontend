// Hand-written DTOs mirroring the services' contracts. When the backend swagger is
// stable these can be generated from request-service/inspect-service swagger.json.

export type RequestStatus =
  | 'new'
  | 'in_progress'
  | 'inspection_scheduled'
  | 'inspection_completed'
  | 'appraisal'
  | 'report_sent'
  | 'closed';

export type ObjectType = 'apartment' | 'house' | 'land' | 'commercial' | 'car';

export interface AppraisalRequest {
  id: string;
  client_id: string;
  email: string;
  phone_number: string;
  object_type?: ObjectType;
  address?: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateRequestInput {
  email: string;
  phone_number: string;
  object_type?: ObjectType;
  address?: string;
}

export interface Inspector {
  id: string;
  name: string;
  username: string;
}

export type InspectionStatus = 'scheduled' | 'completed';

export interface Photo {
  id: string;
  inspection_id: string;
  s3_key: string;
  uploaded_at: string;
}

export interface InspectionContact {
  address: string | null;
  phone_number: string;
}

export interface Inspection {
  id: string;
  request_id: string;
  inspector_id: string | null;
  status: InspectionStatus;
  notes: string | null;
  property_data: Record<string, unknown> | null;
  photos?: Photo[];
  created_at: string;
  updated_at: string;
}

export interface UpdateInspectionInput {
  inspector_id?: string;
  notes?: string;
  property_data?: Record<string, unknown>;
}

export interface AddPhotoResponse {
  photo: Photo;
  upload_url: string;
}

export type AppraisalStatus = 'in_progress' | 'completed';

export interface Comparable {
  id: string;
  appraisal_id: string;
  /** Free-form analog data — the field set is not formalized yet (R-001). */
  data: Record<string, unknown>;
  created_at: string;
}

export type ApartmentCondition = 'excellent' | 'good' | 'satisfactory' | 'unsatisfactory';
export type ApartmentFloor = 'first' | 'middle' | 'last';

export interface DistrictPrice {
  name: string;
  price: number;
}

export interface RepairClass {
  id: string;
  name: string;
  unit_cost: number;
}

export interface ScaleFormulaConfig {
  a: number;
  b: number;
}

export type FloorMatrix = Record<ApartmentFloor, Record<ApartmentFloor, number>>;

export interface ApartmentFormulaConfig {
  id: string;
  scale_formula: ScaleFormulaConfig;
  district_prices: DistrictPrice[];
  condition_coefficients: Record<ApartmentCondition, number>;
  repair_classes: RepairClass[];
  floor_matrix: FloorMatrix;
  location_formula_type: string;
  repair_formula_type: string;
  updated_at: string;
  updated_by?: string;
}

export interface ApartmentObjectInput {
  area: number;
  district: string;
  condition: ApartmentCondition;
  repair_class_id: string;
  floor: ApartmentFloor;
}

export interface ApartmentAnalogInput {
  price_per_sqm: number;
  bargaining_percent: number;
  area: number;
  district: string;
  condition: ApartmentCondition;
  repair_class_id: string;
  floor: ApartmentFloor;
}

export interface ApartmentCalculationInput {
  subject: ApartmentObjectInput;
  analogs: ApartmentAnalogInput[];
}

export interface ApartmentAnalogResult {
  index: number;
  initial_price: number;
  bargaining_percent: number;
  area: number;
  district: string;
  condition: ApartmentCondition;
  repair_class_id: string;
  floor: ApartmentFloor;
  price_after_bargaining: number;
  location_coeff: number;
  price_after_location: number;
  area_coeff: number;
  price_after_area: number;
  repair_cost_delta: number;
  repair_coeff: number;
  price_after_repair: number;
  floor_coeff: number;
  price_after_floor: number;
  bargaining_abs_adj: number;
  location_abs_adj: number;
  area_abs_adj: number;
  repair_abs_adj: number;
  floor_abs_adj: number;
  total_abs_adjustment: number;
  weight: number;
}

export interface ApartmentCalculationResult {
  subject: ApartmentObjectInput;
  analogs: ApartmentAnalogResult[];
  sum_m: number;
  weighted_price_per_sqm: number;
  total_market_value: number;
  calculated_at: string;
}

export interface Appraisal {
  id: string;
  request_id: string;
  appraiser_id: string | null;
  status: AppraisalStatus;
  notes: string | null;
  /** NUMERIC as string — no float rounding. */
  market_value: string | null;
  report_s3_key: string | null;
  comparables?: Comparable[];
  calculation_data?: ApartmentCalculationResult | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UpdateAppraisalInput {
  appraiser_id?: string;
  notes?: string;
  market_value?: string;
}

export interface UploadReportResponse {
  s3_key: string;
  upload_url: string;
}

