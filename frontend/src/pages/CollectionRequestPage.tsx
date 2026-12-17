import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Device, RecyclerPartner } from '../types';
import confetti from 'canvas-confetti';
import {
  Truck,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Building2,
  FileText,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Smartphone
} from 'lucide-react';

export const CollectionRequestPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const targetDeviceId = searchParams.get('deviceId');

  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(targetDeviceId || '');
  const [recyclers, setRecyclers] = useState<RecyclerPartner[]>([]);

  const [address, setAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('09:00 AM - 12:00 PM');
  const [selectedRecyclerId, setSelectedRecyclerId] = useState('');
  const [instructions, setInstructions] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Set default tomorrow date in YYYY-MM-DD
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setPreferredDate(tomorrow.toISOString().split('T')[0]);

    Promise.all([
      api.getDevices(),
      api.getRecyclers()
    ]).then(([devRes, recRes]) => {
      setDevices(devRes.devices);
      if (!selectedDeviceId && devRes.devices.length > 0) {
        setSelectedDeviceId(devRes.devices[0].id);
      }
      setRecyclers(recRes.recyclers);
      if (recRes.recyclers.length > 0) {
        setSelectedRecyclerId(recRes.recyclers[0].id);
      }
    }).catch((err) => {
      setError(err.message || 'Failed to initialize collection form.');
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeviceId) {
      setError('Please select an electronic device for collection.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await api.createPickup({
        device_id: selectedDeviceId,
        pickup_address: address,
        contact_phone: phone,
        preferred_date: preferredDate,
        preferred_time_slot: preferredSlot,
        assigned_recycler_id: selectedRecyclerId || undefined,
        special_instructions: instructions
      });

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });

      navigate(`/my-pickups`);
    } catch (err: any) {
      setError(err.message || 'Failed to submit collection request.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  return (
    <div className="flex bg-slate-50 min-h-[calc(100vh-5rem)]">
      <Sidebar currentRole="user" />

      <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-4xl overflow-y-auto">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
            <Truck className="w-3.5 h-3.5" />
            Certified Doorstep Logistics
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Space_Grotesk']">
            Schedule Free E-Waste Collection
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Book a certified courier pickup window for safe hardware handover and chain-of-custody transfer.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 1. Device Selection Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-emerald-600" />
                1. Select Registered Device
              </label>

              {devices.length > 0 ? (
                <div className="space-y-3">
                  <select
                    value={selectedDeviceId}
                    onChange={(e) => setSelectedDeviceId(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                  >
                    {devices.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.device_code} – {d.device_type} ({d.device_category}) [{d.current_status}]
                      </option>
                    ))}
                  </select>

                  {selectedDevice && (
                    <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-forest-950">{selectedDevice.device_type}</p>
                        <p className="text-slate-500">{selectedDevice.physical_condition}</p>
                      </div>
                      <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                        +{selectedDevice.estimated_co2_saved_kg} kg CO₂
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-slate-500">
                  You have not registered any electronic items yet.{' '}
                  <Link to="/upload" className="font-bold text-emerald-700 underline">
                    Scan a device first
                  </Link>
                </div>
              )}
            </div>

            {/* 2. Pickup Address & Contact */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600" />
                2. Doorstep Address & Courier Contact
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pickup Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street Address, Apt / Suite, City, State"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>
            </div>

            {/* 3. Date & Preferred Window */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                3. Preferred Collection Date & Time Window
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Time Slot</label>
                  <select
                    value={preferredSlot}
                    onChange={(e) => setPreferredSlot(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="09:00 AM - 12:00 PM">Morning (09:00 AM - 12:00 PM)</option>
                    <option value="12:00 PM - 03:00 PM">Afternoon (12:00 PM - 03:00 PM)</option>
                    <option value="03:00 PM - 06:00 PM">Evening (03:00 PM - 06:00 PM)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 4. Recycler Facility Partner Preference */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-600" />
                4. Select Destination Recycler Facility
              </label>

              <select
                value={selectedRecyclerId}
                onChange={(e) => setSelectedRecyclerId(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
              >
                {recyclers.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.city}, {r.state}) — Rating: {r.rating}★ [{r.license_number}]
                  </option>
                ))}
              </select>
            </div>

            {/* 5. Special Courier Instructions */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                5. Special Courier / Safety Instructions (Optional)
              </label>
              <textarea
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g. Ring doorbell #3, battery enclosed in separate anti-static pouch, gate code is 8841."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            {/* Submit CTA */}
            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={submitting || !selectedDeviceId}
                className="w-full sm:w-auto px-8 py-4 bg-forest-900 hover:bg-forest-950 text-white rounded-2xl font-bold text-xs shadow-lg shadow-forest-950/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-40"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Dispatching Courier Order...</span>
                  </>
                ) : (
                  <>
                    <Truck className="w-4 h-4 text-emerald-400" />
                    <span>Confirm & Schedule Free Pickup</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};
