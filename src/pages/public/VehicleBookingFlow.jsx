import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Card } from '../../components/common/Card';
import { Input, Select } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { OtpModal } from '../../components/booking/OtpModal';
import { useAuth } from '../../context/AuthContext';
import { initializeRazorpayPayment } from '../../services/razorpay';
import { Bus, MapPin, Calendar, Clock, User, Phone, Mail, CreditCard, ArrowRight, ShieldCheck, Truck } from 'lucide-react';

export const VehicleBookingFlow = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicleType, setSelectedVehicleType] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form Fields
  const [bookingCategory, setBookingCategory] = useState('Outstation');
  const [pickupLocation, setPickupLocation] = useState('Vadodara Airport / Station');
  const [dropLocation, setDropLocation] = useState('Udaipur / Kevadia / Anywhere');
  const [pickupDate, setPickupDate] = useState(new Date().toISOString().split('T')[0]);
  const [pickupTime, setPickupTime] = useState('08:00 AM');
  const [returnDate, setReturnDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [passengerCount, setPassengerCount] = useState(4);

  // Contact
  const [customerName, setCustomerName] = useState(user ? user.name : '');
  const [customerPhone, setCustomerPhone] = useState(user ? user.phone : '');
  const [customerEmail, setCustomerEmail] = useState(user ? user.email || '' : '');
  const [paymentOption, setPaymentOption] = useState('razorpay');

  const [bookingLoading, setBookingLoading] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);

  useEffect(() => {
    fetchVehiclesData();
  }, []);

  const fetchVehiclesData = async () => {
    try {
      const [vtRes, vRes] = await Promise.all([
        api.get('/vehicle-types'),
        api.get('/vehicles'),
      ]);

      if (vtRes.success) {
        setVehicleTypes(vtRes.vehicleTypes);
        if (vtRes.vehicleTypes.length > 0) {
          setSelectedVehicleType(vtRes.vehicleTypes[0]);
        }
      }
      if (vRes.success) setVehicles(vRes.vehicles);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateEstimate = () => {
    if (!selectedVehicleType) return 5000;
    const baseRates = {
      car: 3500,
      suv: 5500,
      tempo: 8500,
      bus: 18500,
    };
    return baseRates[selectedVehicleType.category] || 6000;
  };

  const handleInitiateBooking = (e) => {
    e.preventDefault();
    if (!customerPhone || customerPhone.length < 10) {
      alert('Please enter valid 10-digit mobile number.');
      return;
    }

    if (user && user.phone === customerPhone) {
      startPaymentAndBooking();
    } else {
      setShowOtpModal(true);
    }
  };

  const startPaymentAndBooking = async () => {
    const totalAmount = calculateEstimate();

    if (paymentOption === 'razorpay') {
      initializeRazorpayPayment({
        amount: totalAmount,
        bookingNumber: `VR-TRV-${Date.now().toString().slice(-5)}`,
        customerName,
        customerPhone,
        customerEmail,
        description: `Vehicle Booking (${selectedVehicleType?.name})`,
        onSuccess: () => {
          executeVehicleBooking(totalAmount, 'upi');
        },
        onFailure: (err) => {
          alert(`Razorpay Payment Cancelled: ${err.message}`);
        },
      });
    } else {
      executeVehicleBooking(totalAmount, 'cash');
    }
  };

  const executeVehicleBooking = async (paidAmt, payMethod) => {
    setBookingLoading(true);
    try {
      // Find matching available vehicle if any
      const matchingVehicle = vehicles.find(
        (v) => v.vehicleType && (v.vehicleType._id === selectedVehicleType._id || v.vehicleType === selectedVehicleType._id)
      );

      const bookingData = {
        vehicleTypeId: selectedVehicleType._id,
        vehicleId: matchingVehicle ? matchingVehicle._id : undefined,
        customerDetails: {
          fullName: customerName,
          phone: customerPhone,
          email: customerEmail,
        },
        pickupLocation,
        dropLocation,
        pickupDate,
        returnDate,
        passengerCount,
        price: paidAmt,
        paidAmount: paidAmt,
        paymentMethod: payMethod,
        notes: `Trip Type: ${bookingCategory}. Time: ${pickupTime}`,
      };

      const res = await api.post('/bookings/vehicle', bookingData);
      if (res.success) {
        navigate(`/booking/${res.bookingNumber}`);
      }
    } catch (err) {
      alert(err.message || 'Vehicle booking failed.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <LoadingState message="Loading available fleet vehicles..." />;

  const estimatedPrice = calculateEstimate();

  return (
    <div className="min-h-screen bg-gray-50/70">
      <PublicNavbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100">
            <Truck className="h-3.5 w-3.5" /> Private Charter & Bus Booking
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900">
            Rent a Vehicle / Luxury Bus
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Book 56-Seater Volvo Buses, 17-Seater Tempo Travellers, or 4-Seater Sedans for private trips, airport transfers & outstation tours.
          </p>
        </div>

        <form onSubmit={handleInitiateBooking} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Vehicle Choice & Trip Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Vehicle Selection */}
            <Card title="1. Select Vehicle Category">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {vehicleTypes.map((vt) => (
                  <div
                    key={vt._id}
                    onClick={() => {
                      setSelectedVehicleType(vt);
                      setPassengerCount(vt.passengerCapacity);
                    }}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between space-y-3 ${
                      selectedVehicleType?._id === vt._id
                        ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-300'
                        : 'border-gray-200 bg-white hover:border-blue-300'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold mb-2">
                        <Bus className="h-5 w-5" />
                      </div>
                      <h4 className="font-bold text-sm text-gray-900">{vt.name}</h4>
                      <p className="text-xs text-gray-500 line-clamp-2">{vt.description}</p>
                    </div>
                    <div className="pt-2 border-t border-gray-200/60 flex justify-between items-center text-xs">
                      <span className="font-semibold text-gray-700">{vt.passengerCapacity} Seats</span>
                      <Badge variant="primary">{vt.category.toUpperCase()}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Step 2: Trip Details */}
            <Card title="2. Trip Details & Locations">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Trip Type *"
                  value={bookingCategory}
                  onChange={(e) => setBookingCategory(e.target.value)}
                >
                  <option value="Outstation">Outstation Tour / Multi-Day</option>
                  <option value="Airport Transfer">Airport / Railway Transfer</option>
                  <option value="Point to Point">Point to Point Charter</option>
                  <option value="Local Sightseeing">Full Day Local Sightseeing</option>
                </Select>

                <Input
                  label="Passenger Count *"
                  type="number"
                  max={selectedVehicleType?.passengerCapacity || 56}
                  value={passengerCount}
                  onChange={(e) => setPassengerCount(Number(e.target.value))}
                  required
                />

                <Input
                  label="Pickup Location *"
                  placeholder="e.g. Vadodara Railway Station"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  icon={MapPin}
                  required
                />

                <Input
                  label="Drop Destination *"
                  placeholder="e.g. Udaipur City / Kevadia"
                  value={dropLocation}
                  onChange={(e) => setDropLocation(e.target.value)}
                  icon={MapPin}
                  required
                />

                <Input
                  label="Pickup Date *"
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  icon={Calendar}
                  required
                />

                <Input
                  label="Pickup Time *"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  icon={Clock}
                  required
                />
              </div>
            </Card>

            {/* Step 3: Customer Information */}
            <Card title="3. Customer Details & Contact">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name *"
                  placeholder="Enter full name"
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
                  className="sm:col-span-2"
                />
              </div>
            </Card>
          </div>

          {/* Right Column: Pricing & Checkout */}
          <div className="space-y-6">
            <Card title="Booking Summary" subtitle={selectedVehicleType ? selectedVehicleType.name : 'Vehicle Rental'}>
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 space-y-2">
                  <span className="text-xs font-semibold text-blue-800 uppercase block">Estimated Charter Rate</span>
                  <div className="text-3xl font-extrabold text-blue-600">₹{estimatedPrice.toLocaleString()}</div>
                  <p className="text-[11px] text-gray-500">Includes vehicle, driver allowance, toll & parking charges.</p>
                </div>

                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span>Vehicle:</span>
                    <strong className="text-gray-900">{selectedVehicleType?.name}</strong>
                  </div>
                  <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span>Pickup:</span>
                    <strong className="text-gray-900 truncate max-w-[150px]">{pickupLocation}</strong>
                  </div>
                  <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span>Drop:</span>
                    <strong className="text-gray-900 truncate max-w-[150px]">{dropLocation}</strong>
                  </div>
                  <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span>Date:</span>
                    <strong className="text-gray-900">{pickupDate}</strong>
                  </div>
                </div>

                {/* Payment Selection */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-gray-700 block">Payment Choice</span>
                  <label className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200 cursor-pointer text-xs">
                    <input
                      type="radio"
                      name="payChoice"
                      value="razorpay"
                      checked={paymentOption === 'razorpay'}
                      onChange={() => setPaymentOption('razorpay')}
                      className="text-blue-600"
                    />
                    <span className="font-semibold text-gray-800">Razorpay Online (UPI / Cards)</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200 cursor-pointer text-xs">
                    <input
                      type="radio"
                      name="payChoice"
                      value="cash"
                      checked={paymentOption === 'cash'}
                      onChange={() => setPaymentOption('cash')}
                      className="text-blue-600"
                    />
                    <span className="font-semibold text-gray-800">Pay Cash at Pickup</span>
                  </label>
                </div>

                <Button type="submit" variant="primary" size="lg" loading={bookingLoading} className="w-full gap-2">
                  {paymentOption === 'razorpay' ? 'Pay & Book Vehicle' : 'Confirm Vehicle Rental'} <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          </div>
        </form>
      </div>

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
