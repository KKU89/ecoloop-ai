export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  address?: string;
  avatar_url?: string;
  created_at?: string;
  device_count?: number;
  pickup_count?: number;
}

export type DeviceStatus =
  | 'Registered'
  | 'AI Analysed'
  | 'Pickup Requested'
  | 'Collected'
  | 'At Recycling Centre'
  | 'Under Processing'
  | 'Recycled'
  | 'Reused';

export interface Device {
  id: string;
  device_code: string;
  user_id: string;
  image_url?: string;
  device_category: string;
  device_type: string;
  brand_model?: string;
  physical_condition: string;
  reuse_recommendation?: string;
  repair_recommendation?: string;
  recycling_recommendation?: string;
  confidence_score: number;
  current_status: DeviceStatus;
  qr_code_url?: string;
  estimated_co2_saved_kg: number;
  estimated_material_value: number;
  notes?: string;
  created_at: string;
  updated_at?: string;
  owner_name?: string;
  owner_email?: string;
  owner_phone?: string;
  pickup?: PickupRequest;
  tracking_events?: TrackingEvent[];
}

export type PickupStatus =
  | 'Requested'
  | 'Scheduled'
  | 'In Transit'
  | 'Collected'
  | 'Delivered'
  | 'Cancelled';

export interface PickupRequest {
  id: string;
  request_code: string;
  user_id: string;
  device_id: string;
  pickup_address: string;
  contact_phone: string;
  preferred_date: string;
  preferred_time_slot: string;
  status: PickupStatus;
  assigned_recycler_id?: string;
  special_instructions?: string;
  created_at: string;
  updated_at?: string;
  device_code?: string;
  device_category?: string;
  device_type?: string;
  image_url?: string;
  user_name?: string;
  user_email?: string;
  recycler_name?: string;
}

export interface TrackingEvent {
  id: string;
  device_id: string;
  status: string;
  location: string;
  notes?: string;
  actor_id?: string;
  event_time: string;
}

export interface RecyclerPartner {
  id: string;
  name: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state?: string;
  license_number: string;
  capabilities: string[];
  rating: number;
  is_active: boolean;
  created_at?: string;
}

export interface RecyclingCertificate {
  id: string;
  certificate_code: string;
  device_id: string;
  user_id: string;
  recycler_id?: string;
  co2_reduction_kg: number;
  metals_recovered_g: number;
  issued_date: string;
  verification_hash: string;
  device_code?: string;
  device_type?: string;
  brand_model?: string;
  user_name?: string;
  recycler_name?: string;
}

export interface AIAnalysisResult {
  device_category: string;
  possible_device_type: string;
  visible_physical_condition: string;
  reuse_recommendation: string;
  repair_recommendation: string;
  recycling_recommendation: string;
  confidence_level: number;
  is_unclear: boolean;
  unclear_message?: string;
  estimated_co2_kg: number;
  estimated_value_usd: number;
  image_url: string;
  analyzed_by_model?: string;
}

export interface UserDashboardData {
  stats: {
    total_devices: number;
    recycled_devices: number;
    active_pickups: number;
    co2_saved_kg: number;
    green_points: number;
  };
  recent_devices: Device[];
  recent_pickups: PickupRequest[];
}

export interface AdminDashboardData {
  stats: {
    total_users: number;
    total_devices: number;
    active_pickups: number;
    completed_pickups: number;
    total_partners: number;
    total_co2_saved_kg: number;
  };
  status_distribution: Record<string, number>;
  category_breakdown: Record<string, number>;
  recent_activity: Array<{
    id: string;
    status: string;
    location: string;
    notes: string;
    event_time: string;
    device_code: string;
  }>;
}

export type EnvironmentalImpactMetrics = any;

export interface EnvironmentalImpactData {
  impact_metrics: {
    total_devices_diverted: number;
    co2_emissions_avoided_kg: number;
    equivalent_trees_planted: number;
    water_preserved_liters: number;
    toxic_lead_diverted_kg: number;
    precious_metals_reclaimed_g: number;
  };
  sdg_alignment: Array<{
    goal: string;
    name: string;
    badge: string;
  }>;
}
