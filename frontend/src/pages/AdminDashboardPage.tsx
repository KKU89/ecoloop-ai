import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { api } from '../services/api';
import { AdminDashboardData } from '../types';
import {
  Shield,
  Users,
  Smartphone,
  Truck,
  Building2,
  Leaf,
  Layers,
  ArrowRight,
  AlertCircle,
  Activity,
  CheckCircle2
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAdminDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminDashboard();
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to load admin operations dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminDashboard();
  }, []);

  return (
    <div className="flex bg-slate-50 min-h-[calc(100vh-5rem)]">
      <Sidebar currentRole="admin" />

      <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-7xl overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Space_Grotesk']">
                Operations Command Center
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                Admin Console
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Global oversight across users, devices, logistics dispatch & certified material recovery.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/admin/pickups"
              className="px-4 py-2.5 bg-forest-900 hover:bg-forest-950 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Truck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Manage Pickups</span>
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-10 h-10 border-4 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            {/* 6 Key Performance Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center justify-between text-slate-400 mb-1">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Users</span>
                  <Users className="w-3.5 h-3.5 text-slate-600" />
                </div>
                <p className="text-2xl font-black text-slate-900 font-['Space_Grotesk']">
                  {data?.stats.total_users || 0}
                </p>
                <Link to="/admin/users" className="text-[10px] font-bold text-emerald-700 hover:underline">
                  Manage users →
                </Link>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center justify-between text-slate-400 mb-1">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Devices</span>
                  <Smartphone className="w-3.5 h-3.5 text-slate-600" />
                </div>
                <p className="text-2xl font-black text-slate-900 font-['Space_Grotesk']">
                  {data?.stats.total_devices || 0}
                </p>
                <Link to="/admin/devices" className="text-[10px] font-bold text-emerald-700 hover:underline">
                  Inspect devices →
                </Link>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center justify-between text-slate-400 mb-1">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Active Pickups</span>
                  <Truck className="w-3.5 h-3.5 text-amber-600" />
                </div>
                <p className="text-2xl font-black text-amber-700 font-['Space_Grotesk']">
                  {data?.stats.active_pickups || 0}
                </p>
                <Link to="/admin/pickups" className="text-[10px] font-bold text-amber-800 hover:underline">
                  Dispatch queue →
                </Link>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center justify-between text-slate-400 mb-1">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Delivered</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <p className="text-2xl font-black text-emerald-700 font-['Space_Grotesk']">
                  {data?.stats.completed_pickups || 0}
                </p>
                <p className="text-[10px] text-slate-400">At recyclers</p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center justify-between text-slate-400 mb-1">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Recyclers</span>
                  <Building2 className="w-3.5 h-3.5 text-teal-600" />
                </div>
                <p className="text-2xl font-black text-teal-700 font-['Space_Grotesk']">
                  {data?.stats.total_partners || 0}
                </p>
                <Link to="/admin/recyclers" className="text-[10px] font-bold text-teal-800 hover:underline">
                  View network →
                </Link>
              </div>

              <div className="bg-gradient-to-br from-emerald-900 to-forest-950 text-white p-4 rounded-2xl shadow-xs">
                <div className="flex items-center justify-between text-emerald-300 mb-1">
                  <span className="text-[10px] font-bold uppercase">Total CO₂</span>
                  <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <p className="text-2xl font-black text-emerald-300 font-['Space_Grotesk']">
                  {data?.stats.total_co2_saved_kg || 0} <span className="text-xs">kg</span>
                </p>
                <p className="text-[10px] text-emerald-200">Avoided</p>
              </div>
            </div>

            {/* Distribution Charts / Visual Breakdowns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Status Distribution */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                <h3 className="text-base font-bold text-slate-900 mb-4 font-['Space_Grotesk']">
                  Devices by Lifecycle Status
                </h3>
                <div className="space-y-3">
                  {data?.status_distribution &&
                    Object.entries(data.status_distribution).map(([statusName, count]) => {
                      const total = data.stats.total_devices || 1;
                      const pct = Math.round((count / total) * 100);
                      return (
                        <div key={statusName}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-semibold text-slate-700">{statusName}</span>
                            <span className="font-bold text-slate-900 font-mono">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Category Breakdown */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                <h3 className="text-base font-bold text-slate-900 mb-4 font-['Space_Grotesk']">
                  Equipment Category Breakdown
                </h3>
                <div className="space-y-3">
                  {data?.category_breakdown &&
                    Object.entries(data.category_breakdown).map(([cat, count]) => {
                      const total = data.stats.total_devices || 1;
                      const pct = Math.round((count / total) * 100);
                      return (
                        <div key={cat}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-semibold text-slate-700 truncate">{cat}</span>
                            <span className="font-bold text-slate-900 font-mono">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-teal-600 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Live Tracking Activity Stream */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-600" />
                    Live Circular Activity & Custody Audit Log
                  </h3>
                  <p className="text-xs text-slate-500">
                    Real-time status transitions across logistics points & recycling centres
                  </p>
                </div>
              </div>

              {data?.recent_activity && data.recent_activity.length > 0 ? (
                <div className="space-y-3">
                  {data.recent_activity.map((act) => (
                    <div
                      key={act.id}
                      className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-forest-900 px-2 py-0.5 bg-emerald-100/60 rounded">
                          {act.device_code}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-800">
                            Status advanced to: <strong className="text-emerald-700">{act.status}</strong>
                          </p>
                          <p className="text-slate-500 text-[11px]">
                            {act.location} • {act.notes}
                          </p>
                        </div>
                      </div>

                      <span className="text-[11px] font-mono text-slate-400">
                        {act.event_time ? new Date(act.event_time).toLocaleString() : 'Recent'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 py-6 text-center">No recent activity logged.</p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};
