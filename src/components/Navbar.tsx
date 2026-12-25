import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  LogOut,
  Menu,
  Plus,
  ShoppingBag,
  Store,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { PageRoute } from '../types';

interface NavbarProps {
  onOpenRequestModal: () => void;
  onOpenDirectDealModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenRequestModal,
  onOpenDirectDealModal,
}) => {
  const {
    route,
    navigate,
    currentUser,
    logout,
    openLogin,
    requests,
    deals,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement | null>(null);

  const isSellerMode = currentUser?.role === 'seller' && route === 'seller';

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const openRequestsCount = requests.filter((r) => !r.linkedDealId).length;
  const myJoinCount = deals.reduce(
    (sum, d) => sum + d.participants.filter((p) => p.isCurrentUser).length,
    0
  );

  // Completely separate navigation for Seller vs Buyer!
  const buyerNavItems: { id: PageRoute; label: string; count?: number }[] = [
    { id: 'cars', label: 'Cars' },
    { id: 'school', label: 'School Items' },
    {
      id: 'requests',
      label: 'Demand Board',
      count: openRequestsCount > 0 ? openRequestsCount : undefined,
    },
    {
      id: 'activity',
      label: 'My Activity',
      count: myJoinCount > 0 ? myJoinCount : undefined,
    },
  ];

  const handleNav = (id: PageRoute) => {
    navigate(id);
    setMobileOpen(false);
    setProfileOpen(false);
  };

  const initials = currentUser
    ? currentUser.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase())
        .join('')
    : '';

  return (
    <header className="sticky top-0 z-40 border-b border-[#e5e5e0] bg-[#f7f7f5]/92 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          onClick={() => handleNav(isSellerMode ? 'seller' : 'home')}
          className="inline-flex shrink-0 items-center gap-[8px] text-[15px] font-semibold tracking-[-0.015em] text-[#111111] transition-opacity hover:opacity-75"
        >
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
          {currentUser?.role === 'seller' && (
            <span className="ml-1 rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
              Seller
            </span>
          )}
        </button>

        {/* Center Links — Separate Seller vs Buyer */}
        {currentUser?.role === 'seller' ? (
          <nav className="hidden items-center gap-7 lg:flex">
            <button
              onClick={() => handleNav('seller')}
              className={`relative py-1 text-[13.5px] ${
                route === 'seller'
                  ? 'font-medium text-[#111111]'
                  : 'text-[#6f6f6a] hover:text-[#111111]'
              }`}
            >
              Seller Portal
              {route === 'seller' && (
                <span className="absolute -bottom-[1px] left-0 right-0 h-[1.5px] bg-[#111111]" />
              )}
            </button>
            <button
              onClick={() => handleNav('cars')}
              className={`relative py-1 text-[13.5px] ${
                route === 'cars'
                  ? 'font-medium text-[#111111]'
                  : 'text-[#6f6f6a] hover:text-[#111111]'
              }`}
            >
              Preview Buyer: Cars
              {route === 'cars' && (
                <span className="absolute -bottom-[1px] left-0 right-0 h-[1.5px] bg-[#111111]" />
              )}
            </button>
            <button
              onClick={() => handleNav('school')}
              className={`relative py-1 text-[13.5px] ${
                route === 'school'
                  ? 'font-medium text-[#111111]'
                  : 'text-[#6f6f6a] hover:text-[#111111]'
              }`}
            >
              Preview Buyer: School
              {route === 'school' && (
                <span className="absolute -bottom-[1px] left-0 right-0 h-[1.5px] bg-[#111111]" />
              )}
            </button>
          </nav>
        ) : (
          <nav className="hidden items-center gap-7 lg:flex">
            {buyerNavItems.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`relative inline-flex items-center gap-1.5 py-1 text-[13.5px] transition-colors ${
                    active
                      ? 'font-medium text-[#111111]'
                      : 'font-normal text-[#6f6f6a] hover:text-[#111111]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#e8e8e2] px-1 text-[10px] font-medium text-[#111111] tabular-nums">
                      {item.count}
                    </span>
                  )}
                  {active && (
                    <span className="absolute -bottom-[1px] left-0 right-0 h-[1.5px] rounded-full bg-[#111111]" />
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* Right Controls */}
        <div className="hidden items-center gap-2.5 sm:flex">
          {currentUser?.role === 'seller' ? (
            <button
              onClick={onOpenDirectDealModal}
              className="inline-flex items-center gap-1 rounded-full border border-[#d6d6d0] bg-white px-4 py-[7px] text-[12.5px] font-medium text-[#111111] transition-colors hover:border-[#111111]"
            >
              <Plus className="h-3.5 w-3.5" />
              Upload deal
            </button>
          ) : (
            <button
              onClick={onOpenRequestModal}
              className="inline-flex items-center gap-1 rounded-full border border-[#d6d6d0] bg-white px-4 py-[7px] text-[12.5px] font-medium text-[#111111] transition-colors hover:border-[#111111]"
            >
              <Plus className="h-3.5 w-3.5" />
              Request product
            </button>
          )}

          {currentUser ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-[#d6d6d0] bg-white py-1 pl-1 pr-2.5 text-left transition-colors hover:border-[#111111]"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111111] text-[10px] font-semibold text-white">
                  {initials}
                </div>
                <span className="max-w-[88px] truncate text-[12.5px] font-medium text-[#111111]">
                  {currentUser.name.split(' ')[0]}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#7b7b7b]" />
              </button>

              {profileOpen && (
                <div className="animate-modal-in absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[#e5e5e0] bg-white shadow-lg shadow-black/5">
                  <div className="border-b border-[#efefe9] bg-[#f7f7f5] px-4 py-3">
                    <p className="truncate text-[13px] font-semibold text-[#111111]">
                      {currentUser.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#7b7b7b]">
                      {currentUser.email}
                    </p>
                    <span className="mt-2 inline-block rounded-full bg-[#111111] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
                      {currentUser.role}
                      {currentUser.businessName ? ` · ${currentUser.businessName}` : ''}
                    </span>
                  </div>

                  <div className="p-1.5 text-[12.5px]">
                    {currentUser.role === 'seller' ? (
                      <button
                        onClick={() => handleNav('seller')}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[#3a3a3a] hover:bg-[#f2f2ee]"
                      >
                        <Store className="h-3.5 w-3.5 text-[#7b7b7b]" />
                        Seller Portal
                      </button>
                    ) : (
                      <button
                        onClick={() => handleNav('activity')}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[#3a3a3a] hover:bg-[#f2f2ee]"
                      >
                        <ShoppingBag className="h-3.5 w-3.5 text-[#7b7b7b]" />
                        My Activity
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        openLogin({
                          role: currentUser.role === 'buyer' ? 'seller' : 'buyer',
                        });
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[#3a3a3a] hover:bg-[#f2f2ee]"
                    >
                      {currentUser.role === 'buyer' ? (
                        <Store className="h-3.5 w-3.5 text-[#7b7b7b]" />
                      ) : (
                        <User className="h-3.5 w-3.5 text-[#7b7b7b]" />
                      )}
                      Switch to {currentUser.role === 'buyer' ? 'Seller' : 'Buyer'} login
                    </button>
                    <div className="my-1 border-t border-[#efefe9]" />
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[#3a3a3a] hover:bg-[#f2f2ee]"
                    >
                      <LogOut className="h-3.5 w-3.5 text-[#7b7b7b]" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => openLogin({ role: 'buyer', returnTo: route === 'login' ? 'cars' : route })}
              className="rounded-full bg-[#111111] px-[19px] py-[8px] text-[13px] font-medium text-white transition-transform duration-200 hover:-translate-y-px hover:bg-black"
            >
              Sign In
            </button>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#dcdcd6] bg-white text-[#111111] lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#e5e5e0] bg-[#f7f7f5] px-5 pb-5 pt-3 lg:hidden">
          {currentUser ? (
            <div className="mb-3 flex items-center justify-between rounded-2xl border border-[#e5e5e0] bg-white p-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-[11px] font-semibold text-white">
                  {initials}
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-[#111111]">{currentUser.name}</p>
                  <p className="text-[10px] uppercase tracking-wider text-[#7b7b7b]">
                    {currentUser.role}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                }}
                className="rounded-full border border-[#d6d6d0] px-3 py-1 text-[11.5px] font-medium text-[#111111]"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="mb-3 grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  openLogin({ role: 'buyer' });
                }}
                className="rounded-full bg-[#111111] py-2 text-[12.5px] font-medium text-white"
              >
                Buyer Sign In
              </button>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  openLogin({ role: 'seller' });
                }}
                className="rounded-full border border-[#d6d6d0] bg-white py-2 text-[12.5px] font-medium text-[#111111]"
              >
                Seller Portal
              </button>
            </div>
          )}

          {currentUser?.role === 'seller' ? (
            <div className="space-y-1">
              <button
                onClick={() => handleNav('seller')}
                className={`block w-full rounded-xl px-3.5 py-2.5 text-left text-[13.5px] ${
                  route === 'seller' ? 'bg-white font-medium text-[#111111]' : 'text-[#555550]'
                }`}
              >
                Seller Portal
              </button>
              <button
                onClick={() => handleNav('cars')}
                className={`block w-full rounded-xl px-3.5 py-2.5 text-left text-[13.5px] ${
                  route === 'cars' ? 'bg-white font-medium text-[#111111]' : 'text-[#555550]'
                }`}
              >
                Preview Buyer: Cars
              </button>
              <button
                onClick={() => handleNav('school')}
                className={`block w-full rounded-xl px-3.5 py-2.5 text-left text-[13.5px] ${
                  route === 'school' ? 'bg-white font-medium text-[#111111]' : 'text-[#555550]'
                }`}
              >
                Preview Buyer: School Items
              </button>
            </div>
          ) : (
            <div className="space-y-1">
              {buyerNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-[13.5px] ${
                    route === item.id
                      ? 'bg-white font-medium text-[#111111]'
                      : 'text-[#555550]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span className="rounded-full bg-[#e8e8e2] px-2 py-0.5 text-[11px] font-medium text-[#111111]">
                      {item.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          <button
            onClick={() => {
              setMobileOpen(false);
              if (currentUser?.role === 'seller') onOpenDirectDealModal();
              else onOpenRequestModal();
            }}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111111] px-4 py-2.5 text-[13px] font-medium text-white"
          >
            <Plus className="h-4 w-4" />
            {currentUser?.role === 'seller' ? 'Upload new deal' : 'Request product'}
          </button>
        </div>
      )}
    </header>
  );
};
