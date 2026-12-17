import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { QRCodeModal } from '../components/QRCodeModal';
import { api } from '../services/api';
import { Device, DeviceStatus } from '../types';
import {
  Layers,
  Search,
  Filter,
  QrCode,
  ExternalLink,
  Leaf,
  AlertCircle,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';

export const ManageDevicesPage: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedDeviceForQR, setSelectedDeviceForQR] = useState<Device | null>(null);

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const res = await api.getDevices();
      setDevices(res.devices);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch global devices list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const handleQuickStatusChange = async (deviceId: string, newStatus: DeviceStatus) => {
    setUpdatingId(deviceId);
    try {
      await api.updateDeviceStatus(deviceId, {
        status: newStatus,
        location: 'Operations Hub Dock',
        notes: `Admin advanced status to ${newStatus}`
      });
      await fetchDevices();
    } catch (err: any) {
      alert(err.message || 'Failed to update device status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = devices.filter((d) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      d.device_code.toLowerCase().includes(term) ||
      d.device_type.toLowerCase().includes(term) ||
      (d.owner_name && d.owner_name.toLowerCase().includes(term)) ||
      (d.owner_email && d.owner_email.toLowerCase().includes(term));
    const matchesStatus = statusFilter === 'ALL' || d.current_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex bg-slate-50 min-h-[calc(100vh-5rem)]">
      <Sidebar currentRole="admin" />

      <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-7xl overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Space_Grotesk']">
                Global Devices Registry
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                Admin Console
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Audit all {devices.length} registered electronic items, override statuses & verify chain-of-custody.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search code, type, owner email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            >
              <option value="ALL">All Statuses</option>
              <option value="Registered">Registered</option>
              <option value="AI Analysed">AI Analysed</option>
              <option value="Pickup Requested">Pickup Requested</option>
              <option value="Collected">Collected</option>
              <option value="At Recycling Centre">At Recycling Centre</option>
              <option value="Under Processing">Under Processing</option>
              <option value="Recycled">Recycled</option>
              <option value="Reused">Reused</option>
            </select>
          </div>
        </div>

        {/* Devices Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3.5 px-4">Device Code</th>
                    <th className="py-3.5 px-4">Type & Category</th>
                    <th className="py-3.5 px-4">Owner</th>
                    <th className="py-3.5 px-4">Status & Action</th>
                    <th className="py-3.5 px-4">CO₂ Offset</th>
                    <th className="py-3.5 px-4 text-right">Passport</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filtered.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-forest-900">
                        {d.device_code}
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{d.device_type}</p>
                        <p className="text-[11px] text-slate-400">{d.device_category}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-800">{d.owner_name || 'User'}</p>
                        <p className="text-[11px] text-slate-400">{d.owner_email}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <select
                            disabled={updatingId === d.id}
                            value={d.current_status}
                            onChange={(e) => handleQuickStatusChange(d.id, e.target.value as DeviceStatus)}
                            className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-forest-950 focus:outline-hidden"
                          >
                            <option value="Registered">Registered</option>
                            <option value="AI Analysed">AI Analysed</option>
                            <option value="Pickup Requested">Pickup Requested</option>
                            <option value="Collected">Collected</option>
                            <option value="At Recycling Centre">At Recycling Centre</option>
                            <option value="Under Processing">Under Processing</option>
                            <option value="Recycled">Recycled</option>
                            <option value="Reused">Reused</option>
                          </select>
                          {updatingId === d.id && (
                            <RefreshCw className="w-3.5 h-3.5 text-amber-600 animate-spin" />
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-emerald-700">
                        +{d.estimated_co2_saved_kg} kg
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedDeviceForQR(d)}
                            title="Show QR"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>
                          <Link
                            to={`/devices/${d.id}`}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[11px] font-bold text-slate-700 transition-colors"
                          >
                            Inspect
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* QR Modal */}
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
