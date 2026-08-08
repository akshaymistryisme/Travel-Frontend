import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { BookingTicketView } from '../../components/booking/BookingTicketView';
import { LoadingState } from '../../components/common/LoadingState';

export const PublicTicketView = () => {
  const { bookingNumber } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBooking();
  }, [bookingNumber]);

  const fetchBooking = async () => {
    try {
      const res = await api.get(`/bookings/lookup/${bookingNumber}`);
      if (res.success) {
        setBooking(res.booking);
      }
    } catch (err) {
      setError(err.message || 'Booking not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/70">
      <PublicNavbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <LoadingState message="Fetching electronic ticket details..." />
        ) : error ? (
          <div className="text-center bg-white p-8 rounded-2xl border border-gray-200 shadow-xs">
            <h3 className="text-base font-bold text-rose-600 mb-2">{error}</h3>
            <p className="text-xs text-gray-500 mb-4">Please check your booking reference number or phone login.</p>
            <Link to="/" className="text-xs text-blue-600 hover:underline">
              ← Return to Home
            </Link>
          </div>
        ) : (
          <BookingTicketView booking={booking} />
        )}
      </div>
    </div>
  );
};
