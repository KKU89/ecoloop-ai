import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { api } from '../services/api';
import { PickupRequest } from '../types';
import {
  Truck,
  Clock,
  Calendar,
  MapPin,
  Building2,
  AlertCircle,
  Plus,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';

export const MyCollectionRequestsPage: React.FC = () => {
  const [pickups, setPickups] = useState<PickupRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPickups = async () => {
    try {
      setLoading(true);
      const res = await api.getPickups();
      setPickups(res.pickups);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve pickup requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups();
  }, []);

  return (
    <div className="flex bg-slate-50 min-h-[calc(100vh-5rem)]">
      <Sidebar currentRole="user" />

      <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-7xl overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Space_Grotesk']">
              My Collection Requests
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Active dispatch schedules, courier pickups & delivery confirmations.
            </p>
          </div>

          <Link
            to="/request-pickup"
            className="inline-flex items-center gap-2 px-5 py-3 bg-forest-900 hover:bg-forest-950 text-white rounded-2xl font-bold text-xs shadow-md shadow-forest-950/20 hover:shadow-lg transition-all"
          >
            <Truck className="w-4 h-4 text-emerald-400" />
            <span>Book New Pickup</span>
          </Link>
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
        ) : pickups.length > 0 ? (
          <div className="space-y-4">
            {pickups.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-mono text-xs font-bold text-slate-900">
                        {p.request_code}
                      </span>
                      <p className="text-[11px] text-slate-400">
                        Submitted: {new Date(p.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-xs font-bold self-start sm:self-auto ${
                    p.status === 'Delivered'
                      ? 'bg-emerald-100 text-emerald-800'
                      : p.status === 'Cancelled'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {p.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-xs">
                  {/* Linked Device */}
                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Linked Device</span>
                    <p className="font-bold text-slate-800 mt-0.5">{p.device_type || 'Device'}</p>
                    <Link
                      to={`/devices/${p.device_id}`}
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-700 hover:underline mt-1"
                    >
                      {p.device_code} <ExternalLink className="w-2.5 h-2.5" />
                    </Link>
                  </div>

                  {/* Pickup Window */}
                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Collection Window</span>
                    <p className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" /> {p.preferred_date}
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-slate-400" /> {p.preferred_time_slot}
                    </p>
                  </div>

                  {/* Recycler Facility */}
                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Assigned Facility</span>
                    <p className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      {p.recycler_name || 'GreenCycle Central Operations'}
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      {p.pickup_address}
                    </p>
                  </div>
                </div>

                {p.special_instructions && (
                  <div className="mt-3 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-slate-600">
                    <strong className="text-slate-800">Special Instructions:</strong> {p.special_instructions}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80">
            <Truck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No pickup requests scheduled</h3>
            <p className="text-xs text-slate-500 mt-1">
              Select one of your registered devices and request free doorstep collection.
            </p>
            <Link
              to="/request-pickup"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors"
            >
              <Truck className="w-3.5 h-3.5" /> Book First Pickup
            </Link>
          </div>
        )}
      </main>
    </div>
  );
};
