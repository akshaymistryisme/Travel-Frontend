import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { BookingTicketView } from '../../components/booking/BookingTicketView';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input, Select } from '../../components/common/Input';
import { LoadingState } from '../../components/common/LoadingState';
import { ArrowLeft, CreditCard, CheckCircle, XCircle } from 'lucide-react';

export const BookingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  // Manual payment modal state
  const [showPayModal, setShowPayModal] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('cash');
  const [payRef, setPayRef] = useState('');
  const [recordingPay, setRecordingPay] = useState(false);

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const fetchBooking = async () => {
    try {
      const res = await api.get(`/bookings/lookup/${id}`);
      if (res.success) {
        setBooking(res.booking);
        setPayAmount(res.booking.balanceAmount || 0);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newBookingStatus, newPaymentStatus) => {
    try {
      const res = await api.put(`/bookings/${booking._id}/status`, {
        bookingStatus: newBookingStatus,
        paymentStatus: newPaymentStatus,
      });
      if (res.success) fetchBooking();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setRecordingPay(true);
    try {
      const res = await api.post('/payments/record', {
        bookingId: booking._id,
        amount: Number(payAmount),
        paymentMethod: payMethod,
        transactionReference: payRef,
      });
      if (res.success) {
        setShowPayModal(false);
        fetchBooking();
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setRecordingPay(false);
    }
  };

  if (loading) return <LoadingState message="Loading booking details..." />;
  if (!booking) return <div className="p-8 text-center text-xs text-gray-500">Booking record not found.</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate('/bookings')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-extrabold text-gray-900">
              Booking #{booking.bookingNumber}
            </h1>
            <p className="text-xs text-gray-500">Customer & Passenger Manifest Ticket</p>
          </div>
        </div>

        <div className="flex gap-2">
          {booking.balanceAmount > 0 && (
            <Button variant="primary" size="sm" onClick={() => setShowPayModal(true)} className="gap-1.5">
              <CreditCard className="h-4 w-4" /> Record Payment (₹{booking.balanceAmount})
            </Button>
          )}
          {booking.bookingStatus !== 'cancelled' && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => handleStatusChange('cancelled', booking.paymentStatus)}
            >
              Cancel Booking
            </Button>
          )}
        </div>
      </div>

      <BookingTicketView booking={booking} />

      {/* Payment Recording Modal */}
      {showPayModal && (
        <Modal isOpen={showPayModal} onClose={() => setShowPayModal(false)} title="Record Manual Payment">
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <Input
              label="Payment Amount (₹) *"
              type="number"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              required
            />
            <Select
              label="Payment Method *"
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value)}
            >
              <option value="cash">Cash</option>
              <option value="upi">UPI / GPay / PhonePe</option>
              <option value="card">Credit / Debit Card</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="other">Other</option>
            </Select>
            <Input
              label="Transaction Reference / Note"
              placeholder="e.g. Cash collected by driver"
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
            />
            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowPayModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={recordingPay}>
                Save Payment Record
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
