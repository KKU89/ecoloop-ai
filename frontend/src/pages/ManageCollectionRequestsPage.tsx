import React, { useEffect, useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { api } from '../services/api';
import { PickupRequest, RecyclerPartner } from '../types';
import {
  Truck,
  Building2,
  Calendar,
  Clock,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Search,
  Filter
} from 'lucide-react';

export const ManageCollectionRequestsPage: React.FC = () => {
  const [pickups, setPickups] = useState<PickupRequest[]>([]);
  const [recyclers, setRecyclers] = useState<RecyclerPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pickupRes, recyclerRes] = await Promise.all([
        api.getPickups(),
        api.getRecyclers()
      ]);
      setPickups(pickupRes.pickups);
      setRecyclers(recyclerRes.recyclers);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch collection requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateStatus = async (
    pickupId: string,
    newStatus: string,
    newRecyclerId?: string
  ) => {
    setUpdatingId(pickupId);
    try {
      await api.updatePickupStatus(pickupId, {
        status: newStatus,
        assigned_recycler_id: newRecyclerId,
        notes: `Admin dispatch updated status to ${newStatus}`
      });
      await fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to update pickup request.');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = pickups.filter((p) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      p.request_code.toLowerCase().includes(term) ||
      (p.user_name && p.user_name.toLowerCase().includes(term)) ||
      (p.device_code && p.device_code.toLowerCase().includes(term)) ||
      p.pickup_address.toLowerCase().includes(term);
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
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
                Collection Logistics Dispatch
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                Admin Console
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Dispatch door-step collection routes, assign certified recyclers & audit intake status.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Filter Controls */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search request code, user, or address..."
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
              <option value="ALL">All Pickup Statuses</option>
              <option value="Requested">Requested</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In Transit">In Transit</option>
              <option value="Collected">Collected</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Requests List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filtered.length > 0 ? (
          <div className="space-y-4">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center font-bold">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {p.request_code}
                        </span>
                        <span className="text-[11px] font-mono text-forest-900 bg-emerald-50 px-2 py-0.5 rounded">
                          Device: {p.device_code}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Requested by <strong className="text-slate-800">{p.user_name || 'User'}</strong> ({p.user_email})
                      </p>
                    </div>
                  </div>

                  {/* Status & Recycler Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Status Select */}
                    <div className="flex items-center gap-1.5">
                      <select
                        disabled={updatingId === p.id}
                        value={p.status}
                        onChange={(e) => handleUpdateStatus(p.id, e.target.value, p.assigned_recycler_id)}
                        className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 focus:outline-hidden"
                      >
                        <option value="Requested">Requested</option>
                        <option value="Scheduled">Scheduled</option>
                        <option value="In Transit">In Transit</option>
                        <option value="Collected">Collected</option>
                        <option value="Delivered">Delivered (Intake)</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>

                      {updatingId === p.id && (
                        <RefreshCw className="w-3.5 h-3.5 text-amber-600 animate-spin" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-xs">
                  {/* Address & Phone */}
                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Pickup Location</span>
                    <p className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {p.pickup_address}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" /> {p.contact_phone}
                    </p>
                  </div>

                  {/* Window */}
                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Scheduled Window</span>
                    <p className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" /> {p.preferred_date}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" /> {p.preferred_time_slot}
                    </p>
                  </div>

                  {/* Partner Assignment */}
                  <div className="p-3 bg-slate-50 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Assigned Recycler Facility</span>
                    <select
                      disabled={updatingId === p.id}
                      value={p.assigned_recycler_id || ''}
                      onChange={(e) => handleUpdateStatus(p.id, p.status, e.target.value)}
                      className="w-full mt-1 p-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden"
                    >
                      <option value="">Select Recycler Partner...</option>
                      {recyclers.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.city})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {p.special_instructions && (
                  <div className="mt-3 text-xs bg-amber-50/70 p-2.5 rounded-xl border border-amber-100 text-amber-900">
                    <strong>Courier Note:</strong> {p.special_instructions}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80">
            <Truck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No matching collection requests</h3>
          </div>
        )}
      </main>
    </div>
  );
};
