import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { TrackingTimeline } from '../components/TrackingTimeline';
import { QRCodeModal } from '../components/QRCodeModal';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Device, DeviceStatus } from '../types';
import {
  Smartphone,
  QrCode,
  Truck,
  Leaf,
  DollarSign,
  AlertCircle,
  Clock,
  ArrowLeft,
  ShieldAlert,
  CheckCircle2,
  Calendar,
  Building2,
  RefreshCw
} from 'lucide-react';

export const DeviceDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);

  // Admin status update state
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState<DeviceStatus>('Collected');
  const [statusLocation, setStatusLocation] = useState('Central Recycling Facility');
  const [statusNote, setStatusNote] = useState('');

  const fetchDevice = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await api.getDevice(id);
      setDevice(res);
      setNewStatus(res.current_status);
    } catch (err: any) {
      setError(err.message || 'Failed to load device details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevice();
  }, [id]);

  const handleAdminUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!device) return;
    setUpdatingStatus(true);
    try {
      await api.updateDeviceStatus(device.id, {
        status: newStatus,
        location: statusLocation,
        notes: statusNote
      });
      await fetchDevice();
      setStatusNote('');
    } catch (err: any) {
      alert(err.message || 'Failed to update device status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="flex bg-slate-50 min-h-[calc(100vh-5rem)]">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error || !device) {
    return (
      <div className="flex bg-slate-50 min-h-[calc(100vh-5rem)]">
        <Sidebar />
        <div className="flex-1 p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">{error || 'Device not found'}</h2>
          <Link to="/my-devices" className="mt-4 inline-block text-xs font-bold text-emerald-700 underline">
            Return to Devices
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex bg-slate-50 min-h-[calc(100vh-5rem)]">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-6xl overflow-y-auto">
        {/* Back Link & Header */}
        <div className="mb-6">
          <Link
            to="/my-devices"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 mb-4 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Devices
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Space_Grotesk']">
                  {device.device_type}
                </h1>
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  {device.current_status}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-1">
                Device Passport ID: <strong className="text-forest-900">{device.device_code}</strong>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setQrOpen(true)}
                className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-2xs flex items-center gap-2 transition-colors"
              >
                <QrCode className="w-4 h-4 text-emerald-600" />
                <span>Show QR Passport</span>
              </button>

              {(!device.pickup || device.pickup.status === 'Cancelled') && (
                <Link
                  to={`/request-pickup?deviceId=${device.id}`}
                  className="px-4 py-2.5 bg-forest-900 hover:bg-forest-950 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
                >
                  <Truck className="w-4 h-4 text-emerald-400" />
                  <span>Request Pickup</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Top Info Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Left: Device Visual */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col items-center justify-center">
            <div className="w-full h-52 rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center border-2 border-emerald-500/20 mb-4">
              <img
                src={device.image_url || '/logo.jpg'}
                alt={device.device_type}
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <p className="text-xs font-bold text-slate-800">{device.brand_model || device.device_type}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{device.device_category}</p>
          </div>

          {/* Middle & Right: Intelligence Specifications */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                Visual Inspection Findings
              </p>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                {device.physical_condition}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl">
                <p className="text-[10px] font-bold text-emerald-800 uppercase">Reuse Opportunity</p>
                <p className="text-xs text-slate-700 mt-0.5">{device.reuse_recommendation || 'Evaluated for refurbishment'}</p>
              </div>

              <div className="p-3 bg-teal-50/70 border border-teal-100 rounded-xl">
                <p className="text-[10px] font-bold text-teal-800 uppercase">Recycling Strategy</p>
                <p className="text-xs text-slate-700 mt-0.5">{device.recycling_recommendation || 'Closed-loop precious metal reclamation'}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Confidence</p>
                <p className="text-base font-bold text-emerald-700">{device.confidence_score}%</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase">CO₂ Offset</p>
                <p className="text-base font-bold text-teal-700">+{device.estimated_co2_saved_kg} kg</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Est. Scrap Value</p>
                <p className="text-base font-bold text-slate-800">~${device.estimated_material_value}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tracking Timeline & Custody Log */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs mb-8">
          <h3 className="text-base font-bold text-slate-900 mb-6 font-['Space_Grotesk']">
            Lifecycle Progress & Timeline
          </h3>
          <TrackingTimeline currentStatus={device.current_status} events={device.tracking_events || (device as any).timeline || []} />
        </div>

        {/* Pickup Request Details if exists */}
        {device.pickup && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Truck className="w-5 h-5 text-emerald-600" />
                Active Pickup Request: {device.pickup.request_code}
              </h3>
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                {device.pickup.status}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-slate-400 font-bold uppercase text-[10px]">Pickup Address</p>
                <p className="text-slate-800 font-medium mt-1">{device.pickup.pickup_address}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-slate-400 font-bold uppercase text-[10px]">Scheduled Window</p>
                <p className="text-slate-800 font-medium mt-1">
                  {device.pickup.preferred_date} ({device.pickup.preferred_time_slot})
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-slate-400 font-bold uppercase text-[10px]">Assigned Recycler</p>
                <p className="text-slate-800 font-medium mt-1">
                  {device.pickup.recycler_name || 'GreenCycle Central Operations'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Admin Direct Management Controls */}
        {isAdmin && (
          <div className="bg-amber-50/60 border border-amber-200/90 rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-4">
              <ShieldAlert className="w-5 h-5 text-amber-700" />
              <h3 className="text-base font-bold text-amber-950 font-['Space_Grotesk']">
                Admin Lifecycle Controls
              </h3>
            </div>
            <p className="text-xs text-amber-800 mb-6">
              As an authorized admin, you can update this device's status directly in the circular registry, record physical intake location, and issue completion certificates.
            </p>

            <form onSubmit={handleAdminUpdateStatus} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Advance Status To</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as DeviceStatus)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold"
                >
                  <option value="Registered">Registered</option>
                  <option value="AI Analysed">AI Analysed</option>
                  <option value="Pickup Requested">Pickup Requested</option>
                  <option value="Collected">Collected</option>
                  <option value="At Recycling Centre">At Recycling Centre</option>
                  <option value="Under Processing">Under Processing</option>
                  <option value="Recycled">Recycled (Cert Issued)</option>
                  <option value="Reused">Reused (Cert Issued)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Intake / Processing Location</label>
                <input
                  type="text"
                  value={statusLocation}
                  onChange={(e) => setStatusLocation(e.target.value)}
                  placeholder="Facility #2 dock..."
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status Note</label>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Sorting complete..."
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="sm:col-span-3 flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={updatingStatus}
                  className="px-6 py-2.5 bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {updatingStatus ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                  Update Device Status & Chain of Custody
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* QR Modal */}
      {qrOpen && (
        <QRCodeModal
          isOpen={qrOpen}
          onClose={() => setQrOpen(false)}
          deviceCode={device.device_code}
          qrDataUrl={device.qr_code_url}
        />
      )}
    </div>
  );
};
