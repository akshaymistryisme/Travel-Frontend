import React from 'react';
import { Link } from 'react-router-dom';
import { Bus, User, Phone, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const PublicNavbar = () => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-base shadow-xs">
            <Bus className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold text-base text-gray-900 tracking-tight block">Travelia Tours</span>
            <span className="text-[10px] text-gray-500 font-medium block -mt-0.5">Gujarat & All India Booking</span>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/" className="text-xs font-medium text-gray-700 hover:text-blue-600 hidden sm:block">
            Browse Tours
          </Link>

          <Link to="/vehicles/book" className="text-xs font-medium text-blue-600 hover:text-blue-700 hidden sm:block font-semibold">
            Rent / Book Vehicle
          </Link>

          {user ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100 hover:bg-blue-100 transition-colors"
            >
              <ShieldCheck className="h-4 w-4" /> Admin Portal
            </Link>
          ) : (
            <Link
              to="/auth/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-2xs"
            >
              <User className="h-4 w-4" /> Staff / Admin Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
