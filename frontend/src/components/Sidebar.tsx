import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  UploadCloud,
  Laptop,
  Truck,
  Sparkles,
  Users,
  Building2,
  BarChart3,
  QrCode,
  ShieldAlert,
} from 'lucide-react';

interface SidebarProps {
  currentRole?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentRole }) => {
  const { user } = useAuth();
  const effectiveRole = currentRole || user?.role || 'user';
  const isAdmin = effectiveRole === 'admin';

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-emerald-800 text-white shadow-sm'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  const adminLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-purple-800 text-white shadow-sm'
        : 'text-slate-600 hover:text-purple-950 hover:bg-purple-50'
    }`;

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between hidden md:flex">
      <div className="space-y-6">
        {/* User Workspace Links */}
        <div>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            User Workspace
          </p>
          <nav className="space-y-1">
            <NavLink to="/dashboard" className={linkClass}>
              <LayoutDashboard className="w-4 h-4" />
              User Dashboard
            </NavLink>
            <NavLink to="/upload" className={linkClass}>
              <UploadCloud className="w-4 h-4 text-emerald-500" />
              Upload E-Waste
            </NavLink>
            <NavLink to="/my-devices" className={linkClass}>
              <Laptop className="w-4 h-4" />
              My Devices
            </NavLink>
            <NavLink to="/my-pickups" className={linkClass}>
              <Truck className="w-4 h-4" />
              Collection Requests
            </NavLink>
            <NavLink to="/impact" className={linkClass}>
              <BarChart3 className="w-4 h-4" />
              Environmental Impact
            </NavLink>
          </nav>
        </div>

        {/* Admin Operations Section */}
        {isAdmin && (
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between px-3 mb-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                Admin Console
              </p>
            </div>
            <nav className="space-y-1">
              <NavLink to="/admin" end className={adminLinkClass}>
                <LayoutDashboard className="w-4 h-4 text-purple-400" />
                Overview & KPIs
              </NavLink>
              <NavLink to="/admin/users" className={adminLinkClass}>
                <Users className="w-4 h-4 text-purple-400" />
                Manage Users
              </NavLink>
              <NavLink to="/admin/devices" className={adminLinkClass}>
                <Laptop className="w-4 h-4 text-purple-400" />
                Manage Devices
              </NavLink>
              <NavLink to="/admin/pickups" className={adminLinkClass}>
                <Truck className="w-4 h-4 text-purple-400" />
                Manage Pickups
              </NavLink>
              <NavLink to="/admin/recyclers" className={adminLinkClass}>
                <Building2 className="w-4 h-4 text-purple-400" />
                Recycler Partners
              </NavLink>
            </nav>
          </div>
        )}
      </div>

      {/* Account Info Pill */}
      {user && (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
          <div className="truncate">
            <p className="text-xs font-bold text-slate-800 truncate">{user.full_name}</p>
            <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
          </div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
            isAdmin ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-emerald-800'
          }`}>
            {effectiveRole}
          </span>
        </div>
      )}
    </aside>
  );
};
