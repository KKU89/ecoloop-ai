import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { QRCodeModal } from '../components/QRCodeModal';
import { api } from '../services/api';
import { Device, DeviceStatus } from '../types';
import {
  Smartphone,
  Sparkles,
  QrCode,
  Truck,
  Leaf,
  Filter,
  Search,
  AlertCircle,
  ExternalLink,
  Plus
} from 'lucide-react';

export const MyDevicesPage: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedDeviceForQR, setSelectedDeviceForQR] = useState<Device | null>(null);

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const res = await api.getDevices();
      setDevices(res.devices);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve registered devices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const filteredDevices = devices.filter((d) => {
    const matchesSearch =
      d.device_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.device_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.device_category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'ALL' || d.current_status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex bg-slate-50 min-h-[calc(100vh-5rem)]">
      <Sidebar currentRole="user" />

      <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-7xl overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Space_Grotesk']">
              My Registered Devices
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Complete inventory of e-waste devices with digital QR tracking passports.
            </p>
          </div>

          <Link
            to="/upload"
            className="inline-flex items-center gap-2 px-5 py-3 bg-forest-900 hover:bg-forest-950 text-white rounded-2xl font-bold text-xs shadow-md shadow-forest-950/20 hover:shadow-lg transition-all"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Scan & Register Device</span>
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by code, type or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full sm:w-auto p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
            >
              <option value="ALL">All Lifecycle Statuses</option>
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

        {/* Device Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredDevices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDevices.map((d) => (
              <div
                key={d.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-lg transition-all p-5 flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {d.device_code}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {d.current_status}
                    </span>
                  </div>

                  {/* Image & Type */}
                  <div className="h-40 w-full rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center border border-slate-100 mb-4">
                    <img
                      src={d.image_url || '/logo.jpg'}
                      alt={d.device_type}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>

                  <h3 className="text-base font-bold text-slate-900 font-['Space_Grotesk'] leading-snug">
                    {d.device_type}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{d.device_category}</p>

                  <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                    {d.physical_condition}
                  </p>

                  {/* Impact preview */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Leaf className="w-3.5 h-3.5 text-emerald-600" /> CO₂ Offset
                    </span>
                    <span className="font-bold text-emerald-700">+{d.estimated_co2_saved_kg} kg</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-5 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setSelectedDeviceForQR(d)}
                    className="py-2 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-slate-200"
                  >
                    <QrCode className="w-3.5 h-3.5 text-emerald-700" />
                    Passport QR
                  </button>

                  <Link
                    to={`/devices/${d.id}`}
                    className="py-2 px-3 bg-forest-900 hover:bg-forest-950 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
                  >
                    <span>Timeline</span>
                    <ExternalLink className="w-3 h-3 text-emerald-400" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80">
            <Smartphone className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No matching devices found</h3>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your search criteria or scan a new electronic device.
            </p>
            <Link
              to="/upload"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" /> Scan Device with AI
            </Link>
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
