import React, { useState, useEffect } from 'react';
import { Store, Truck, ShoppingBag, Phone, User, ShieldCheck, X, ArrowRight } from 'lucide-react';
import { PersonaMode, RecipientRole, UserProfile } from '../types';

interface LoginModalProps {
  initialRole: PersonaMode;
  savedProfiles: Partial<Record<PersonaMode, UserProfile>>;
  allowClose?: boolean;
  onLogin: (profile: UserProfile) => void;
  onClose?: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  initialRole,
  savedProfiles,
  allowClose = true,
  onLogin,
  onClose,
}) => {
  const [role, setRole] = useState<PersonaMode>(initialRole);
  const existing = savedProfiles[role];

  const [name, setName] = useState(existing?.name || '');
  const [phone, setPhone] = useState(existing?.phone || '');
  const [shopName, setShopName] = useState(existing?.shopName || '');
  const [shopType, setShopType] = useState(existing?.shopType || 'Kirana');
  const [vehicleNumber, setVehicleNumber] = useState(existing?.vehicleNumber || '');
  const [defaultRoute, setDefaultRoute] = useState(existing?.defaultRoute || '');
  const [buyingFor, setBuyingFor] = useState<RecipientRole>(existing?.buyingFor || 'Parent');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const prof = savedProfiles[role];
    setName(prof?.name || '');
    setPhone(prof?.phone || '');
    setShopName(prof?.shopName || '');
    setShopType(prof?.shopType || 'Kirana');
    setVehicleNumber(prof?.vehicleNumber || '');
    setDefaultRoute(prof?.defaultRoute || '');
    setBuyingFor(prof?.buyingFor || 'Parent');
    setError(null);
  }, [role, savedProfiles]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name to continue.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    const profile: UserProfile = {
      id: existing?.id || `user-${role}-${Date.now()}`,
      role,
      name: name.trim(),
      phone: phone.trim(),
      shopName: role === 'shop' ? shopName.trim() || `${name.trim()}'s Shop` : undefined,
      shopType: role === 'shop' ? shopType : undefined,
      vehicleNumber: role === 'driver' ? vehicleNumber.trim().toUpperCase() : undefined,
      defaultRoute: role === 'driver' ? defaultRoute.trim() : undefined,
      buyingFor: role === 'buyer' ? buyingFor : undefined,
      loggedInAt: new Date().toLocaleDateString('en-IN'),
    };
    onLogin(profile);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-[440px] max-h-[92dvh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-extrabold text-lg leading-tight">Sign in to B-Bill</h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Select your role — your details are remembered on this device
            </p>
          </div>
          {allowClose && onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/15 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
          {/* Role Selector */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'shop' as const, label: 'Kirana / Shop', Icon: Store },
              { id: 'driver' as const, label: 'Driver', Icon: Truck },
              { id: 'buyer' as const, label: 'Buyer', Icon: ShoppingBag },
            ].map(({ id, label, Icon }) => {
              const hasSaved = Boolean(savedProfiles[id]);
              return (
                <button
                  type="button"
                  key={id}
                  onClick={() => setRole(id)}
                  className={`relative py-2.5 px-2 rounded-2xl border flex flex-col items-center gap-1 text-xs font-extrabold transition ${
                    role === id
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  <span>{label}</span>
                  {hasSaved && (
                    <span className="text-[9px] font-bold text-emerald-500">Saved ✓</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Common Fields: Name & Phone */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                Your Name *
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sharma Ji / Ramesh / Priya"
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                Mobile Number *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9820144120"
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 outline-none focus:border-slate-900"
              />
            </div>
          </div>

          {/* Role-Specific Remembered Details */}
          {role === 'shop' && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
              <p className="text-xs font-extrabold text-slate-800">Shop Details (Remembered)</p>
              <input
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="Shop / Business Name (e.g. Ganesh Kirana)"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
              />
              <div className="flex flex-wrap gap-1.5">
                {['Kirana', 'Mechanic', 'Tailor', 'Bakery', 'Medical', 'Other'].map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setShopType(t)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      shopType === t
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {role === 'driver' && (
            <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-3.5 space-y-2.5">
              <p className="text-xs font-extrabold text-orange-900">
                Driver &amp; Vehicle Details (Remembered)
              </p>
              <input
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                placeholder="Vehicle Number (e.g. MH-12-TR-4821)"
                className="w-full px-3 py-2 rounded-xl border border-orange-200 bg-white text-xs font-bold uppercase"
              />
              <input
                value={defaultRoute}
                onChange={(e) => setDefaultRoute(e.target.value)}
                placeholder="Optional Route (leave blank if no fixed route)"
                className="w-full px-3 py-2 rounded-xl border border-orange-200 bg-white text-xs font-semibold"
              />
            </div>
          )}

          {role === 'buyer' && (
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5 space-y-2">
              <p className="text-xs font-extrabold text-emerald-900">
                Default Buying For (Remembered)
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {(['Parent', 'Boss', 'Customer', 'Accountant'] as RecipientRole[]).map((r) => (
                  <button
                    type="button"
                    key={r}
                    onClick={() => setBuyingFor(r)}
                    className={`py-1.5 rounded-xl text-[11px] font-bold border ${
                      buyingFor === r
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition"
          >
            <span>{existing ? `Continue as ${existing.name}` : 'Save & Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Details remembered locally on your device</span>
          </div>
        </form>
      </div>
    </div>
  );
};

