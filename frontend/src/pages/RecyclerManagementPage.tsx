import React, { useEffect, useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { api } from '../services/api';
import { RecyclerPartner } from '../types';
import {
  Building2,
  Plus,
  Star,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
  AlertCircle,
  X,
  CheckCircle2
} from 'lucide-react';

export const RecyclerManagementPage: React.FC = () => {
  const [recyclers, setRecyclers] = useState<RecyclerPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add Recycler Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [capabilitiesStr, setCapabilitiesStr] = useState('Smartphones, Laptops, PCBs, Batteries');
  const [rating, setRating] = useState('4.85');

  const fetchRecyclers = async () => {
    try {
      setLoading(true);
      const res = await api.getRecyclers();
      setRecyclers(res.recyclers);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch recycler partners.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecyclers();
  }, []);

  const handleCreateRecycler = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const caps = capabilitiesStr.split(',').map((c) => c.trim()).filter(Boolean);
      await api.addRecycler({
        name,
        contact_person: contactPerson,
        email,
        phone,
        address,
        city,
        state,
        license_number: licenseNumber,
        capabilities: caps,
        rating: parseFloat(rating) || 4.8
      });
      setModalOpen(false);
      // Reset
      setName('');
      setContactPerson('');
      setEmail('');
      setPhone('');
      setAddress('');
      setCity('');
      setState('');
      setLicenseNumber('');
      await fetchRecyclers();
    } catch (err: any) {
      alert(err.message || 'Failed to add recycler partner.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex bg-slate-50 min-h-[calc(100vh-5rem)]">
      <Sidebar currentRole="admin" />

      <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-7xl overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Space_Grotesk']">
                Certified Recycler Network
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                Admin Console
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              EPA-licensed metallurgical refining partners, dismantling hubs & downstream certifications.
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-3 bg-forest-900 hover:bg-forest-950 text-white rounded-2xl font-bold text-xs shadow-md shadow-forest-950/20 hover:shadow-lg transition-all"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Onboard New Recycler</span>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Recyclers Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : recyclers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recyclers.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 leading-tight">{r.name}</h3>
                        <p className="text-[11px] text-slate-400">{r.contact_person}</p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 shrink-0">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                      {r.rating}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 my-4">
                    <p className="flex items-center gap-1.5 text-[11px]">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <strong className="text-slate-800">License:</strong> {r.license_number}
                    </p>
                    <p className="flex items-center gap-1.5 text-[11px]">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {r.address}, {r.city}{r.state ? `, ${r.state}` : ''}
                    </p>
                    <p className="flex items-center gap-1.5 text-[11px]">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {r.email}
                    </p>
                    <p className="flex items-center gap-1.5 text-[11px]">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {r.phone}
                    </p>
                  </div>

                  {/* Capabilities Tags */}
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-[10px] font-bold uppercase text-slate-400 mb-1.5">Processing Capabilities</p>
                    <div className="flex flex-wrap gap-1.5">
                      {r.capabilities?.map((cap, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold"
                        >
                          {cap}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1 text-[11px] text-emerald-700 font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> EPA Verified
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Status: Active</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80">
            <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No recycler partners found</h3>
          </div>
        )}

        {/* Modal for adding recycler */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 relative max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setModalOpen(false)}
                className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-6">
                <span className="text-xs font-bold uppercase text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                  Partner Onboarding
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">
                  Onboard Certified Recycler Facility
                </h3>
              </div>

              <form onSubmit={handleCreateRecycler} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Company / Facility Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. EcoRefine Metals Corp"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Contact Person</label>
                    <input
                      type="text"
                      required
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="e.g. David Lin"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">EPA License #</label>
                    <input
                      type="text"
                      required
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      placeholder="EPA-WA-2024-901"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="contact@facility.com"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1-800-..."
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Physical Street Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="123 Industrial Parkway"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Seattle"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="WA"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Processing Capabilities (Comma Separated)</label>
                  <input
                    type="text"
                    value={capabilitiesStr}
                    onChange={(e) => setCapabilitiesStr(e.target.value)}
                    placeholder="Laptops, PCBs, Lithium Cells, Telecom"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 bg-forest-900 hover:bg-forest-950 text-white rounded-xl text-xs font-bold shadow-xs transition-colors disabled:opacity-50"
                  >
                    {submitting ? 'Registering...' : 'Add Recycler'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
