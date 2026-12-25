import React from 'react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { navigate } = useStore();

  return (
    <footer className="mt-16 border-t border-[#e5e5e0] bg-[#f7f7f5]">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-sm">
            <div className="inline-flex items-center gap-[8px] text-[15px] font-semibold tracking-[-0.015em] text-[#111111]">
              <svg
                width="15"
                height="17"
                viewBox="0 0 16 18"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M1 3h14v3H1zM1 8h11v3H1zM1 13h14v3H1z" opacity="0.28" />
                <path d="M3 1.5h3v15H3zM6 9c2.6-1 4.4-3.6 5.2-7.5H14c-.8 4.4-2.5 7-5 7.5 2.5.5 4.2 3.1 5 7.5h-2.8C10.4 12.6 8.6 10 6 9z" />
              </svg>
              <span>CollectiveBuy</span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-[#7b7b7b]">
              Buyers unite for cars and school items. Dealers and vendors compete with MOQ and the
              lowest group price.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 text-[13px] text-[#555550]">
            <button onClick={() => navigate('home')} className="hover:text-[#111111]">
              Home
            </button>
            <button onClick={() => navigate('cars')} className="hover:text-[#111111]">
              Cars
            </button>
            <button onClick={() => navigate('school')} className="hover:text-[#111111]">
              School Items
            </button>
            <button onClick={() => navigate('requests')} className="hover:text-[#111111]">
              Demand Board
            </button>
            <button onClick={() => navigate('activity')} className="hover:text-[#111111]">
              My Activity
            </button>
            <button onClick={() => navigate('login')} className="hover:text-[#111111]">
              Sign In
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#e5e5e0] pt-6 text-[12px] text-[#9a9a9a] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CollectiveBuy. Interactive prototype.</p>
          <p>Refundable commitment fees and accounts are stored locally in your browser.</p>
        </div>
      </div>
    </footer>
  );
};
