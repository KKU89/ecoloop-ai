import {
  User,
  Device,
  PickupRequest,
  RecyclerPartner,
  RecyclingCertificate,
  AIAnalysisResult,
  UserDashboardData,
  AdminDashboardData,
  EnvironmentalImpactData
} from '../types';

const BASE_URL = (import.meta as any).env?.VITE_API_URL || '/api';

function getHeaders(isFormData = false): HeadersInit {
  const token = localStorage.getItem('ecoloop_token');
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorMsg = `Server error (${res.status})`;
    try {
      const errorJson = await res.json();
      errorMsg = errorJson.detail || errorJson.message || errorMsg;
    } catch {
      // ignore
    }
    throw new Error(errorMsg);
  }
  return res.json();
}

export const api = {
  // Auth
  async register(data: { email: string; password: string; full_name: string; role?: string; phone?: string; address?: string }) {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse<{ access_token: string; token_type: string; user: User }>(res);
  },

  async login(data: { email: string; password: string }) {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse<{ access_token: string; token_type: string; user: User }>(res);
  },

  async getMe() {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: getHeaders()
    });
    return handleResponse<{ user: User }>(res);
  },

  // AI Vision
  async analyzeImage(file: File): Promise<{ success: boolean; analysis: AIAnalysisResult }> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${BASE_URL}/ai/analyze`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData
    });
    return handleResponse<{ success: boolean; analysis: AIAnalysisResult }>(res);
  },

  // Devices
  async createDevice(data: {
    image_url?: string;
    device_category: string;
    device_type: string;
    brand_model?: string;
    physical_condition: string;
    reuse_recommendation?: string;
    repair_recommendation?: string;
    recycling_recommendation?: string;
    confidence_score?: number;
    estimated_co2_saved_kg?: number;
    estimated_material_value?: number;
    notes?: string;
  }): Promise<Device> {
    const res = await fetch(`${BASE_URL}/devices`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse<Device>(res);
  },

  async getDevices(params?: { status?: string; category?: string }): Promise<{ devices: Device[]; total: number }> {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.category) query.append('category', params.category);
    const url = `${BASE_URL}/devices${query.toString() ? `?${query.toString()}` : ''}`;
    const res = await fetch(url, { headers: getHeaders() });
    return handleResponse<{ devices: Device[]; total: number }>(res);
  },

  async getDevice(id: string): Promise<Device> {
    const res = await fetch(`${BASE_URL}/devices/${id}`, {
      headers: getHeaders()
    });
    return handleResponse<Device>(res);
  },

  async updateDeviceStatus(id: string, data: { status: string; location?: string; notes?: string }) {
    const res = await fetch(`${BASE_URL}/devices/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse<{ success: boolean; new_status: string }>(res);
  },

  // Pickups
  async createPickup(data: {
    device_id: string;
    pickup_address: string;
    contact_phone: string;
    preferred_date: string;
    preferred_time_slot: string;
    special_instructions?: string;
    assigned_recycler_id?: string;
  }): Promise<PickupRequest> {
    const res = await fetch(`${BASE_URL}/pickups`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse<PickupRequest>(res);
  },

  async getPickups(status?: string): Promise<{ pickups: PickupRequest[]; total: number }> {
    const url = status ? `${BASE_URL}/pickups?status=${encodeURIComponent(status)}` : `${BASE_URL}/pickups`;
    const res = await fetch(url, { headers: getHeaders() });
    return handleResponse<{ pickups: PickupRequest[]; total: number }>(res);
  },

  async updatePickupStatus(id: string, data: { status: string; assigned_recycler_id?: string; notes?: string }) {
    const res = await fetch(`${BASE_URL}/pickups/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse<{ success: boolean; status: string }>(res);
  },

  // Tracking
  async getTracking(deviceIdOrCode: string): Promise<{
    device: Device;
    events: any[];
    certificate?: RecyclingCertificate;
  }> {
    const res = await fetch(`${BASE_URL}/tracking/${deviceIdOrCode}`);
    return handleResponse<{
      device: Device;
      events: any[];
      certificate?: RecyclingCertificate;
    }>(res);
  },

  // QR
  async generateQR(device_code: string, custom_url?: string) {
    const res = await fetch(`${BASE_URL}/qr/generate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ device_code, custom_url })
    });
    return handleResponse<{ device_code: string; qr_code_data_url: string; target_url: string }>(res);
  },

  // Recyclers
  async getRecyclers(): Promise<{ recyclers: RecyclerPartner[]; total: number }> {
    const res = await fetch(`${BASE_URL}/recyclers`);
    return handleResponse<{ recyclers: RecyclerPartner[]; total: number }>(res);
  },

  async addRecycler(data: Omit<RecyclerPartner, 'id' | 'is_active'>): Promise<RecyclerPartner> {
    const res = await fetch(`${BASE_URL}/recyclers`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return handleResponse<RecyclerPartner>(res);
  },

  // Dashboards
  async getUserDashboard(): Promise<UserDashboardData> {
    const res = await fetch(`${BASE_URL}/dashboard/user`, {
      headers: getHeaders()
    });
    return handleResponse<UserDashboardData>(res);
  },

  async getAdminDashboard(): Promise<AdminDashboardData> {
    const res = await fetch(`${BASE_URL}/dashboard/admin`, {
      headers: getHeaders()
    });
    return handleResponse<AdminDashboardData>(res);
  },

  // Environmental Impact
  async getImpact(): Promise<EnvironmentalImpactData> {
    const res = await fetch(`${BASE_URL}/impact`);
    return handleResponse<EnvironmentalImpactData>(res);
  },

  // Admin User Management
  async getAdminUsers(): Promise<{ users: User[]; total: number }> {
    const res = await fetch(`${BASE_URL}/admin/users`, {
      headers: getHeaders()
    });
    return handleResponse<{ users: User[]; total: number }>(res);
  },

  async updateAdminUserRole(userId: string, role: 'user' | 'admin') {
    const res = await fetch(`${BASE_URL}/admin/users/${userId}/role?role=${role}`, {
      method: 'PATCH',
      headers: getHeaders()
    });
    return handleResponse<{ success: boolean; user_id: string; new_role: string }>(res);
  },

  // Certificates
  async getCertificates(): Promise<{ certificates: RecyclingCertificate[] }> {
    const res = await fetch(`${BASE_URL}/certificates`, {
      headers: getHeaders()
    });
    return handleResponse<{ certificates: RecyclingCertificate[] }>(res);
  },

  async getConfigStatus(): Promise<any> {
    const res = await fetch(`${BASE_URL}/config/status`);
    return handleResponse<any>(res);
  },

  async getEnvironmentalImpact(): Promise<any> {
    const res = await fetch(`${BASE_URL}/impact`);
    return handleResponse<any>(res);
  },

  async createRecycler(data: any): Promise<any> {
    return this.addRecycler(data);
  },

  async updateUserRole(userId: string, role: 'user' | 'admin'): Promise<any> {
    return this.updateAdminUserRole(userId, role);
  },

  async issueCertificate(device_id: string, co2_reduction_kg?: number, metals_recovered_g?: number) {
    const res = await fetch(`${BASE_URL}/certificates`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ device_id, co2_reduction_kg, metals_recovered_g })
    });
    return handleResponse<RecyclingCertificate>(res);
  }
};
