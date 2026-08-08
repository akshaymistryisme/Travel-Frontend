import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { SeatSelector } from '../../components/seatMap/SeatSelector';
import { OtpModal } from '../../components/booking/OtpModal';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/Input';
import { Card } from '../../components/common/Card';
import { LoadingState } from '../../components/common/LoadingState';
import { useAuth } from '../../context/AuthContext';
import { initializeRazorpayPayment } from '../../services/razorpay';
import { CheckCircle2, User, Phone, Mail, MapPin, Calendar, Bus, ArrowRight, ArrowLeft, CreditCard, ShieldCheck } from 'lucide-react';

export const BookingFlow = () => {
  const { id: tourId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [step, setStep] = useState(1); // 1: Schedule, 2: Seats, 3: Details
  const [tour, setTour] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);

  // Form Fields
  const [customerName, setCustomerName] = useState(user ? user.name : '');
  const [customerPhone, setCustomerPhone] = useState(user ? user.phone : '');
  const [customerEmail, setCustomerEmail] = useState(user ? user.email || '' : '');
  const [passengers, setPassengers] = useState([]);
  const [pickupPoint, setPickupPoint] = useState('');
  const [paymentOption, setPaymentOption] = useState('razorpay'); // 'razorpay' or 'cash'

  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, [tourId]);

  const fetchInitialData = async () => {
    try {
      const tRes = await api.get(`/tours/${tourId}`);
      if (tRes.success) setTour(tRes.tour);

      const sRes = await api.get(`/schedules?tour=${tourId}&status=open`);
      if (sRes.success) {
        setSchedules(sRes.schedules);
        const urlScheduleId = searchParams.get('schedule');
        if (urlScheduleId) {
          const match = sRes.schedules.find((s) => s._id === urlScheduleId);
          if (match) {
            setSelectedSchedule(match);
            setStep(2);
          }
        } else if (sRes.schedules.length > 0) {
          setSelectedSchedule(sRes.schedules[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSeatToggle = (seatNum) => {
    if (selectedSeats.includes(seatNum)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatNum));
      setPassengers(passengers.filter((p) => p.seatNumber !== seatNum));
    } else {
      const newSeats = [...selectedSeats, seatNum];
      setSelectedSeats(newSeats);
      setPassengers([
        ...passengers,
        { fullName: passengers.length === 0 ? customerName : `Passenger ${newSeats.length}`, seatNumber: seatNum },
      ]);
    }
  };

  const handleProceedToDetails = () => {
    if (!selectedSeats.length) {
      alert('Please select at least 1 seat to proceed.');
      return;
    }
    setStep(3);
  };

  const handleInitiateBooking = (e) => {
    e.preventDefault();
    if (!customerPhone || customerPhone.length < 10) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (user && user.phone === customerPhone) {
      startPaymentAndBooking();
    } else {
      setShowOtpModal(true);
    }
  };

  const startPaymentAndBooking = async () => {
    const totalPrice = selectedSchedule ? (selectedSchedule.price || tour.adultPrice) * selectedSeats.length : 0;

    if (paymentOption === 'razorpay') {
      initializeRazorpayPayment({
        amount: totalPrice,
        bookingNumber: `TRV-${Date.now().toString().slice(-5)}`,
        customerName,
        customerPhone,
        customerEmail,
        description: `Booking for ${tour.tourName} (${selectedSeats.length} seats)`,
        onSuccess: (payResult) => {
          executeBooking(totalPrice, 'upi');
        },
        onFailure: (err) => {
          alert(`Razorpay Payment Failed: ${err.message || 'Transaction cancelled'}`);
        },
      });
    } else {
      executeBooking(totalPrice, 'cash');
    }
  };

  const executeBooking = async (paidAmt, payMethod = 'cash') => {
    setBookingLoading(true);
    try {
      const bookingData = {
        scheduleId: selectedSchedule._id,
        customerDetails: {
          fullName: customerName,
          phone: customerPhone,
          email: customerEmail,
        },
        passengers,
        seats: selectedSeats,
        pickupPoint: pickupPoint || selectedSchedule.startingPoint,
        paidAmount: paidAmt,
        paymentMethod: payMethod,
        createdVia: user ? 'user' : 'guest',
      };

      const res = await api.post('/bookings/tour', bookingData);
      if (res.success) {
        navigate(`/booking/${res.bookingNumber}`);
      }
    } catch (err) {
      alert(err.message || 'Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <LoadingState message="Setting up booking session..." />;
  if (!tour) return <div className="p-8 text-center text-xs text-gray-500">Tour package not found.</div>;

  const totalPrice = selectedSchedule ? (selectedSchedule.price || tour.adultPrice) * selectedSeats.length : 0;

  return (
    <div className="min-h-screen bg-gray-50/70">
      <PublicNavbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Stepper Progress */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex justify-between items-center text-xs font-semibold">
          <div className={`flex items-center gap-2 ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>1</span>
            <span>Schedule</span>
          </div>
          <span className="text-gray-300">➔</span>
          <div className={`flex items-center gap-2 ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>2</span>
            <span>Seat Map</span>
          </div>
          <span className="text-gray-300">➔</span>
          <div className={`flex items-center gap-2 ${step >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${step >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>3</span>
            <span>Passengers & Razorpay</span>
          </div>
        </div>

        {/* STEP 1: SCHEDULE SELECTION */}
        {step === 1 && (
          <Card title="Step 1: Choose Departure Schedule" subtitle={tour.tourName}>
            <div className="space-y-4">
              {schedules.map((sched) => (
                <div
                  key={sched._id}
                  onClick={() => setSelectedSchedule(sched)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-wrap justify-between items-center gap-4 ${
                    selectedSchedule?._id === sched._id
                      ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-300'
                      : 'border-gray-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-bold text-sm text-gray-900">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      {new Date(sched.departureDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                      <span className="text-xs font-normal text-gray-500">at {sched.departureTime}</span>
                    </div>
                    <p className="text-xs text-gray-600 flex items-center gap-1.5">
                      <Bus className="h-3.5 w-3.5 text-gray-400" /> Vehicle:{' '}
                      <strong>{sched.vehicle ? sched.vehicle.make + ' ' + sched.vehicle.model : 'Volvo AC Bus'}</strong>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-extrabold text-blue-600 block">₹{sched.price}</span>
                    <span className="text-[11px] text-emerald-700 font-medium">
                      {sched.seatInventory?.availableSeats} seats left
                    </span>
                  </div>
                </div>
              ))}

              <div className="pt-4 flex justify-end">
                <Button
                  variant="primary"
                  size="md"
                  disabled={!selectedSchedule}
                  onClick={() => setStep(2)}
                  className="gap-1.5"
                >
                  Select Seats <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* STEP 2: SEAT MAP SELECTOR */}
        {step === 2 && selectedSchedule && (
          <Card
            title="Step 2: Interactive Seat Map Selection"
            subtitle={`${tour.tourName} — ${new Date(selectedSchedule.departureDate).toLocaleDateString()}`}
            action={
              <Button variant="ghost" size="sm" onClick={() => setStep(1)} className="gap-1">
                <ArrowLeft className="h-3.5 w-3.5" /> Change Date
              </Button>
            }
          >
            <div className="space-y-6">
              <SeatSelector
                seatMap={selectedSchedule.seatMap}
                occupiedSeats={selectedSchedule.occupiedSeats}
                selectedSeats={selectedSeats}
                onSeatToggle={handleSeatToggle}
              />

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-gray-100 bg-white">
                <div>
                  <span className="text-xs text-gray-500 block">Selected Seats:</span>
                  <span className="text-sm font-bold text-gray-900">
                    {selectedSeats.join(', ') || 'No seats selected'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-500 block">Total Amount:</span>
                  <span className="text-xl font-extrabold text-blue-600">₹{totalPrice.toLocaleString()}</span>
                </div>
                <Button
                  variant="primary"
                  size="md"
                  disabled={selectedSeats.length === 0}
                  onClick={handleProceedToDetails}
                  className="gap-1.5"
                >
                  Proceed to Passenger & Payment <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* STEP 3: CUSTOMER & PASSENGER DETAILS + RAZORPAY */}
        {step === 3 && (
          <form onSubmit={handleInitiateBooking} className="space-y-6">
            <Card title="Step 3: Passenger Information & Razorpay Payment">
              <div className="space-y-6">
                {/* Contact Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name *"
                    placeholder="Enter customer full name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    icon={User}
                    required
                  />
                  <Input
                    label="Mobile Phone Number *"
                    placeholder="10-digit mobile number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    icon={Phone}
                    required
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="customer@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    icon={Mail}
                  />
                  <Input
                    label="Pickup Point"
                    placeholder={selectedSchedule.startingPoint}
                    value={pickupPoint}
                    onChange={(e) => setPickupPoint(e.target.value)}
                    icon={MapPin}
                  />
                </div>

                {/* Passenger Names for Selected Seats */}
                <div className="border-t border-gray-100 pt-4 space-y-3">
                  <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Passenger Names ({selectedSeats.length} Seats)
                  </h4>
                  {selectedSeats.map((seat, idx) => (
                    <div key={seat} className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200">
                      <span className="w-10 h-8 rounded-lg bg-blue-600 text-white font-mono font-bold text-xs flex items-center justify-center">
                        {seat}
                      </span>
                      <Input
                        placeholder={`Passenger ${idx + 1} Name`}
                        value={passengers[idx]?.fullName || ''}
                        onChange={(e) => {
                          const updated = [...passengers];
                          updated[idx] = { ...updated[idx], fullName: e.target.value, seatNumber: seat };
                          setPassengers(updated);
                        }}
                        required
                      />
                    </div>
                  ))}
                </div>

                {/* Payment Option Selection */}
                <div className="border-t border-gray-100 pt-4 space-y-3">
                  <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Select Payment Method</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label
                      className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${
                        paymentOption === 'razorpay'
                          ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-200'
                          : 'border-gray-200 bg-white hover:border-blue-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value="razorpay"
                        checked={paymentOption === 'razorpay'}
                        onChange={() => setPaymentOption('razorpay')}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <div>
                        <span className="font-bold text-xs text-gray-900 block flex items-center gap-1.5">
                          <CreditCard className="h-4 w-4 text-blue-600" /> Razorpay Online Gateway
                        </span>
                        <span className="text-[11px] text-gray-500">UPI (GPay/PhonePe), Cards, NetBanking</span>
                      </div>
                    </label>

                    <label
                      className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${
                        paymentOption === 'cash'
                          ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-200'
                          : 'border-gray-200 bg-white hover:border-blue-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value="cash"
                        checked={paymentOption === 'cash'}
                        onChange={() => setPaymentOption('cash')}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <div>
                        <span className="font-bold text-xs text-gray-900 block">Pay Cash at Boarding</span>
                        <span className="text-[11px] text-gray-500">Pay directly to bus driver / guide</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-semibold text-blue-900 block">Razorpay Test Key: rzp_test_TMvXO4sAZkPc7F</span>
                    <span className="text-blue-700">Instant PDF Ticket Voucher generated after confirmation</span>
                  </div>
                  <div className="text-right">
                    <span className="text-gray-500 block">Total Payable:</span>
                    <span className="text-xl font-extrabold text-blue-700">₹{totalPrice.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                  <Button type="button" variant="outline" onClick={() => setStep(2)}>
                    Back to Seats
                  </Button>
                  <Button type="submit" variant="primary" loading={bookingLoading} className="gap-1.5">
                    {paymentOption === 'razorpay' ? 'Proceed to Razorpay Checkout' : 'Confirm & Generate Ticket'}{' '}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </form>
        )}
      </div>

      {/* OTP Verification Modal for Guest Users */}
      {showOtpModal && (
        <OtpModal
          isOpen={showOtpModal}
          onClose={() => setShowOtpModal(false)}
          phone={customerPhone}
          customerName={customerName}
          onSuccess={() => {
            startPaymentAndBooking();
          }}
        />
      )}
    </div>
  );
};
