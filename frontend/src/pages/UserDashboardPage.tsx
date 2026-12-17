import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { QRCodeModal } from '../components/QRCodeModal';
import { api } from '../services/api';
import { UserDashboardData, Device } from '../types';
import {
  Sparkles,
  Smartphone,
  Recycle,
  Truck,
  Leaf,
  Award,
  ArrowRight,
  QrCode,
  ExternalLink,
  PlusCircle,
  AlertCircle,
  Clock
} from 'lucide-react';

export const UserDashboardPage: React.FC = () => {
  const [data, setData] = useState<UserDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // QR Modal
  const [selectedDeviceForQR, setSelectedDeviceForQR] = useState<Device | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.getUserDashboard();
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to load user dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <div className="flex bg-slate-50 min-h-[calc(100vh-5rem)]">
      <Sidebar currentRole="user" />

      <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-7xl overflow-y-auto">
        {/* Header with Title and Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Space_Grotesk']">
                Circular Dashboard
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Eco Citizen
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Monitor your registered electronic hardware, pickup schedules & verified carbon offsets.
            </p>
          </div>

          <Link
            to="/upload"
            className="inline-flex items-center gap-2 px-5 py-3 bg-forest-900 hover:bg-forest-950 text-white rounded-2xl font-bold text-xs shadow-md shadow-forest-950/20 hover:shadow-lg transition-all"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Upload E-Waste (AI Scan)</span>
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-slate-500 mt-3 font-medium">Synchronizing circular registry...</p>
          </div>
        ) : (
          <>
            {/* Top Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              {/* Total Devices */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Registered Devices
                  </span>
                  <Smartphone className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 font-['Space_Grotesk']">
                  {data?.stats.total_devices || 0}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">Cataloged with AI</p>
              </div>

              {/* Recycled / Repurposed */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Recycled / Reused
                  </span>
                  <Recycle className="w-4 h-4 text-teal-600" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-teal-700 font-['Space_Grotesk']">
                  {data?.stats.recycled_devices || 0}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">Lifecycle completed</p>
              </div>

              {/* Active Pickups */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Active Pickups
                  </span>
                  <Truck className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-amber-700 font-['Space_Grotesk']">
                  {data?.stats.active_pickups || 0}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">In dispatch / transit</p>
              </div>

              {/* CO2 Saved */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    CO₂ Avoided
                  </span>
                  <Leaf className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-emerald-700 font-['Space_Grotesk']">
                  {data?.stats.co2_saved_kg || 0} <span className="text-sm font-bold text-slate-500">kg</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-1">Verified carbon offset</p>
              </div>

              {/* Green Points */}
              <div className="bg-gradient-to-br from-emerald-900 to-forest-950 text-white p-5 rounded-2xl shadow-md shadow-emerald-950/20 col-span-2 lg:col-span-1">
                <div className="flex items-center justify-between text-emerald-300 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Green Points
                  </span>
                  <Award className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-amber-300 font-['Space_Grotesk']">
                  {data?.stats.green_points || 0}
                </p>
                <p className="text-[11px] text-emerald-200 mt-1">Circular credit tier</p>
              </div>
            </div>

            {/* Quick Action Banner */}
            <div className="mb-8 p-6 bg-gradient-to-r from-emerald-50 via-teal-50 to-slate-50 border border-emerald-200/80 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-600/25 shrink-0">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Have unused or non-functional electronics at home?
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Capture a photo. Our Gemini 3.8 Flash model will analyze circular options and schedule free doorstep collection.
                  </p>
                </div>
              </div>

              <Link
                to="/upload"
                className="shrink-0 px-5 py-2.5 bg-forest-900 hover:bg-forest-950 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all"
              >
                <span>Start AI Analysis</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Recent Registered Devices */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    My Registered Devices
                  </h3>
                  <p className="text-xs text-slate-500">
                    Electronic equipment cataloged under your account
                  </p>
                </div>
                <Link
                  to="/my-devices"
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                >
                  View All <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {data?.recent_devices && data.recent_devices.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-3 px-3">Device Code</th>
                        <th className="py-3 px-3">Category & Type</th>
                        <th className="py-3 px-3">Condition</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3">CO₂ Offset</th>
                        <th className="py-3 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {data.recent_devices.map((device) => (
                        <tr key={device.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-3 font-mono font-bold text-forest-900">
                            {device.device_code}
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-bold text-slate-900">{device.device_type}</p>
                            <span className="text-[10px] text-slate-400">{device.device_category}</span>
                          </td>
                          <td className="py-3 px-3 max-w-xs truncate text-slate-600">
                            {device.physical_condition}
                          </td>
                          <td className="py-3 px-3">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                              {device.current_status}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-bold text-emerald-700">
                            +{device.estimated_co2_saved_kg} kg
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setSelectedDeviceForQR(device)}
                                title="View QR Passport"
                                className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                              >
                                <QrCode className="w-4 h-4" />
                              </button>
                              <Link
                                to={`/devices/${device.id}`}
                                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg text-[11px] transition-colors"
                              >
                                View Details
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <Smartphone className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-xs">No devices registered yet.</p>
                  <Link
                    to="/upload"
                    className="inline-block mt-3 text-xs font-bold text-emerald-700 hover:underline"
                  >
                    Scan your first device →
                  </Link>
                </div>
              )}
            </div>

            {/* Recent Collection Requests */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Recent Collection Requests
                  </h3>
                  <p className="text-xs text-slate-500">
                    Pickup logistics and courier tracking
                  </p>
                </div>
                <Link
                  to="/my-pickups"
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                >
                  View All <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {data?.recent_pickups && data.recent_pickups.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-3 px-3">Request ID</th>
                        <th className="py-3 px-3">Linked Device</th>
                        <th className="py-3 px-3">Preferred Slot</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3">Address</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {data.recent_pickups.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-3 font-mono font-bold text-slate-900">
                            {p.request_code}
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-bold text-slate-800">{p.device_type || 'Device'}</span>
                            <span className="block text-[10px] font-mono text-slate-400">{p.device_code}</span>
                          </td>
                          <td className="py-3 px-3 text-slate-600">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400" />
                              <span>{p.preferred_date} ({p.preferred_time_slot})</span>
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              p.status === 'Delivered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : p.status === 'Cancelled'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-slate-500 max-w-xs truncate">
                            {p.pickup_address}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <Truck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-xs">No active pickup requests right now.</p>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* QR Code Modal */}
      {selectedDeviceForQR && (
        <QRCodeModal
          isOpen={Boolean(selectedDeviceForQR)}
          onClose={() => setSelectedDeviceForQR(null)}
          deviceCode={selectedDeviceForQR.device_code}
          qrDataUrl={selectedDeviceForQR.qr_code_url}
        />
      )}
    </div>
  );
};
