import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  Store,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Category, UserRole } from '../types';

type AuthMode = 'signin' | 'signup';

export const LoginPage: React.FC = () => {
  const { login, signup, loginAsDemo, loginRedirectHint, navigate, currentUser, logout } =
    useStore();

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    loginRedirectHint?.role ?? 'buyer'
  );
  const [mode, setMode] = useState<AuthMode>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [dealerCode, setDealerCode] = useState('');
  const [categoryFocus, setCategoryFocus] = useState<Category | 'both'>('both');

  useEffect(() => {
    if (loginRedirectHint?.role) {
      setSelectedRole(loginRedirectHint.role);
    }
  }, [loginRedirectHint]);

  const isSeller = selectedRole === 'seller';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'signin') {
      const res = login(email, password, selectedRole);
      if (!res.ok) setError(res.error ?? 'Unable to sign in.');
      return;
    }
    const res = signup({
      role: selectedRole,
      name,
      email,
      phone,
      city,
      password,
      businessName: isSeller ? businessName : undefined,
      dealerCode: isSeller ? dealerCode : undefined,
      categoryFocus: isSeller ? categoryFocus : undefined,
    });
    if (!res.ok) setError(res.error ?? 'Unable to create account.');
  };

  const fillDemoCreds = (targetRole: UserRole) => {
    setSelectedRole(targetRole);
    setMode('signin');
    setError('');
    setEmail(
      targetRole === 'buyer' ? 'buyer@collectivebuy.in' : 'seller@collectivebuy.in'
    );
    setPassword('password123');
  };

  return (
    <div className="animate-fade-in mx-auto min-h-[calc(100vh-4.25rem)] max-w-5xl px-5 py-10 sm:px-6 sm:py-14">
      <button
        type="button"
        onClick={() => navigate('home')}
        className="mb-7 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#7b7b7b] transition-colors hover:text-[#111111]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to CollectiveBuy
      </button>

      {loginRedirectHint?.message && !currentUser && (
        <div className="mb-6 rounded-2xl border border-[#e5e5e0] bg-white px-4 py-3 text-[13px] text-[#3a3a3a]">
          {loginRedirectHint.message}
        </div>
      )}

      <div className="grid overflow-hidden rounded-[28px] border border-[#e5e5e0] bg-white lg:grid-cols-12">
        {/* Minimal Dark Editorial Left Panel */}
        <div className="flex flex-col justify-between bg-[#111111] p-8 text-white sm:p-10 lg:col-span-5">
          <div>
            <div className="inline-flex items-center gap-[8px] text-[15px] font-semibold tracking-[-0.015em]">
              <svg
                width="16"
                height="18"
                viewBox="0 0 16 18"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M1 3h14v3H1zM1 8h11v3H1zM1 13h14v3H1z" opacity="0.28" />
                <path d="M3 1.5h3v15H3zM6 9c2.6-1 4.4-3.6 5.2-7.5H14c-.8 4.4-2.5 7-5 7.5 2.5.5 4.2 3.1 5 7.5h-2.8C10.4 12.6 8.6 10 6 9z" />
              </svg>
              <span>CollectiveBuy</span>
            </div>

            <h1 className="mt-10 text-[30px] font-medium leading-[1.08] tracking-[-0.03em]">
              <span className="block text-white/45">
                {isSeller ? 'Seller Portal' : 'Buyer Portal'}
              </span>
              {isSeller ? 'Bid lower. Win MOQ.' : 'Unite. Save more.'}
            </h1>

            <p className="mt-4 text-[13.5px] leading-relaxed text-white/65">
              {isSeller
                ? 'See live buyer requests for cars and school items, launch MOQ-backed pools, and beat competing quotes.'
                : 'Join group pools with a refundable fee, post desired products, and unlock wholesale pricing together.'}
            </p>
          </div>

          <div className="mt-10 border-t border-white/15 pt-5 text-[11.5px] leading-relaxed text-white/55">
            Local demo auth stored in your browser. Password for seeded demo accounts:{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-white">
              password123
            </code>
          </div>
        </div>

        {/* Clean White Right Panel */}
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
          {currentUser ? (
            <div className="mx-auto w-full max-w-md py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#111111] text-white">
                {currentUser.role === 'seller' ? (
                  <Store className="h-6 w-6" />
                ) : (
                  <User className="h-6 w-6" />
                )}
              </div>
              <p className="mt-4 text-[11px] font-medium uppercase tracking-widest text-[#9a9a9a]">
                Signed in as {currentUser.role}
              </p>
              <h2 className="mt-1.5 text-[24px] font-medium tracking-[-0.025em] text-[#111111]">
                {currentUser.name}
              </h2>
              <p className="mt-1 text-[13px] text-[#7b7b7b]">
                {currentUser.email}
                {currentUser.businessName ? ` · ${currentUser.businessName}` : ''}
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <div className="cb-hero-cta">
                  <button
                    type="button"
                    onClick={() => navigate(currentUser.role === 'seller' ? 'requests' : 'cars')}
                    className="cb-hero-cta-btn"
                  >
                    {currentUser.role === 'seller' ? 'Open Demand Board' : 'Explore Cars'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('school')}
                  className="rounded-full border border-[#d6d6d0] bg-white px-5 py-[11px] text-[13.5px] font-medium text-[#111111] hover:border-[#111111]"
                >
                  School Items
                </button>
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-2.5 border-t border-[#efefe9] pt-6">
                <button
                  type="button"
                  onClick={() =>
                    loginAsDemo(currentUser.role === 'seller' ? 'buyer' : 'seller')
                  }
                  className="rounded-full bg-[#f2f2ee] px-4 py-2 text-[12px] font-medium text-[#111111] hover:bg-[#e5e5e0]"
                >
                  Switch to demo {currentUser.role === 'seller' ? 'buyer' : 'seller'}
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-full border border-[#d6d6d0] px-4 py-2 text-[12px] font-medium text-[#555550] hover:border-[#111111] hover:text-[#111111]"
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-md">
              {/* Role Pill Switch */}
              <div className="inline-flex w-full rounded-full border border-[#e0e0da] bg-[#ededE8] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('buyer');
                    setError('');
                  }}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-[13px] font-medium transition-all ${
                    !isSeller
                      ? 'bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[#6f6f6a] hover:text-[#111111]'
                  }`}
                >
                  <User className="h-3.5 w-3.5" />
                  Buyer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('seller');
                    setError('');
                  }}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-[13px] font-medium transition-all ${
                    isSeller
                      ? 'bg-[#111111] text-white'
                      : 'text-[#6f6f6a] hover:text-[#111111]'
                  }`}
                >
                  <Store className="h-3.5 w-3.5" />
                  Seller / Dealer
                </button>
              </div>

              {/* Sign In / Sign Up tabs */}
              <div className="mt-6 flex gap-6 border-b border-[#e5e5e0]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError('');
                  }}
                  className={`relative pb-3 text-[13.5px] font-medium ${
                    mode === 'signin' ? 'text-[#111111]' : 'text-[#9a9a9a] hover:text-[#111111]'
                  }`}
                >
                  Sign in
                  {mode === 'signin' && (
                    <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#111111]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className={`relative pb-3 text-[13.5px] font-medium ${
                    mode === 'signup' ? 'text-[#111111]' : 'text-[#9a9a9a] hover:text-[#111111]'
                  }`}
                >
                  Create {isSeller ? 'seller' : 'buyer'} account
                  {mode === 'signup' && (
                    <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#111111]" />
                  )}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                {error && (
                  <div className="rounded-xl border border-[#e5d0d0] bg-[#fcf5f5] px-3.5 py-2.5 text-[12px] text-[#7a2020]">
                    {error}
                  </div>
                )}

                {mode === 'signup' && (
                  <>
                    <div>
                      <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                        {isSeller ? 'Contact name *' : 'Full name *'}
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9a9a]" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={isSeller ? 'Rajesh Sharma' : 'Pavan Kumar'}
                          className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] py-2.5 pl-10 pr-3.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {isSeller && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                            Business name *
                          </label>
                          <div className="relative">
                            <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9a9a]" />
                            <input
                              type="text"
                              required
                              value={businessName}
                              onChange={(e) => setBusinessName(e.target.value)}
                              placeholder="Apex Auto Hub"
                              className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] py-2.5 pl-10 pr-3.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                            Category
                          </label>
                          <select
                            value={categoryFocus}
                            onChange={(e) =>
                              setCategoryFocus(e.target.value as Category | 'both')
                            }
                            className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
                          >
                            <option value="both">Cars & School Items</option>
                            <option value="cars">Cars only</option>
                            <option value="school">School items only</option>
                          </select>
                        </div>
                      </div>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                          Phone *
                        </label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9a9a]" />
                          <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="98765 43210"
                            className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] py-2.5 pl-10 pr-3.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                          City *
                        </label>
                        <div className="relative">
                          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9a9a]" />
                          <input
                            type="text"
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="Hyderabad"
                            className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] py-2.5 pl-10 pr-3.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {isSeller && (
                      <div>
                        <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                          GST / Dealer ID (optional)
                        </label>
                        <input
                          type="text"
                          value={dealerCode}
                          onChange={(e) => setDealerCode(e.target.value)}
                          placeholder="DLR-HYD-2026"
                          className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] px-3.5 py-2.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
                        />
                      </div>
                    )}
                  </>
                )}

                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#3a3a3a]">
                    Email *
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9a9a]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={
                        isSeller ? 'seller@collectivebuy.in' : 'buyer@collectivebuy.in'
                      }
                      className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] py-2.5 pl-10 pr-3.5 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-[12px] font-medium text-[#3a3a3a]">Password *</label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => fillDemoCreds(selectedRole)}
                        className="text-[11.5px] text-[#7b7b7b] underline underline-offset-2 hover:text-[#111111]"
                      >
                        Fill demo
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9a9a]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full rounded-xl border border-[#e0e0da] bg-[#f7f7f5] py-2.5 pl-10 pr-10 text-[13.5px] focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9a9a9a] hover:text-[#111111]"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <div className="cb-hero-cta w-full">
                    <button type="submit" className="cb-hero-cta-btn w-full">
                      {mode === 'signin'
                        ? `Sign in as ${isSeller ? 'seller' : 'buyer'}`
                        : `Create ${isSeller ? 'seller' : 'buyer'} account`}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </form>

              <div className="mt-7 flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#9a9a9a]">
                <span className="h-px flex-1 bg-[#e5e5e0]" />
                <span>Quick demo access</span>
                <span className="h-px flex-1 bg-[#e5e5e0]" />
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => loginAsDemo('buyer')}
                  className="rounded-full border border-[#d6d6d0] bg-white py-2.5 text-[12.5px] font-medium text-[#111111] transition-colors hover:border-[#111111]"
                >
                  Demo buyer
                </button>
                <button
                  type="button"
                  onClick={() => loginAsDemo('seller')}
                  className="rounded-full border border-[#d6d6d0] bg-white py-2.5 text-[12.5px] font-medium text-[#111111] transition-colors hover:border-[#111111]"
                >
                  Demo seller
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
