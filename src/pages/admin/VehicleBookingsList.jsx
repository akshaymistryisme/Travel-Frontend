import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { LoadingState } from '../../components/common/LoadingState';
import { Plus, Truck } from 'lucide-react';

export const VehicleBookingsList = () => {
  const [bookings, setBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    vehicleId: '',
    customerDetails: { fullName: '', phone: '', email: '' },
    pickupLocation: 'Vadodara Airport',
    dropLocation: 'Udaipur City Center',
    pickupDate: new Date().toISOString().split('T')[0],
    passengerCount: 4,
    price: 8500,
    paidAmount: 8500,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bRes, vRes] = await Promise.all([
        api.get('/bookings?bookingType=vehicle'),
        api.get('/vehicles'),
      ]);

      if (bRes.success) setBookings(bRes.bookings);
      if (vRes.success) setVehicles(vRes.vehicles);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/bookings/vehicle', form);
      if (res.success) {
        setShowModal(false);
        fetchData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Vehicle-Only Bookings</h1>
          <p className="text-xs text-gray-500 mt-1">Airport transfers, point-to-point charter rentals & outstation trips</p>
        </div>
        <Button variant="primary" size="md" onClick={() => setShowModal(true)} className="gap-1.5">
          <Plus className="h-4 w-4" /> Book Vehicle Rental
        </Button>
      </div>

      <Card>
        {loading ? (
          <LoadingState message="Loading vehicle bookings..." />
        ) : (
          <Table headers={['Booking #', 'Customer Name', 'Vehicle', 'Pickup ➔ Drop', 'Date', 'Amount', 'Status']}>
            {bookings.map((b) => (
              <tr key={b._id} className="hover:bg-gray-50/80">
                <td className="px-6 py-3 font-mono font-bold text-xs text-blue-600">{b.bookingNumber}</td>
                <td className="px-6 py-3 font-semibold text-gray-900">{b.customer ? b.customer.fullName : 'Guest'}</td>
                <td className="px-6 py-3 text-xs text-gray-700 font-medium">
                  {b.vehicle ? b.vehicle.make + ' ' + b.vehicle.model : 'Custom Rental'}
                </td>
                <td className="px-6 py-3 text-xs text-gray-600">
                  {b.pickupPoint} ➔ {b.dropPoint}
                </td>
                <td className="px-6 py-3 text-xs text-gray-600">
                  {b.pickupDate ? new Date(b.pickupDate).toLocaleDateString() : '-'}
                </td>
                <td className="px-6 py-3 font-bold text-gray-900">₹{b.totalAmount?.toLocaleString()}</td>
                <td className="px-6 py-3">
                  <Badge variant={b.bookingStatus === 'confirmed' ? 'success' : 'warning'}>{b.bookingStatus}</Badge>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {showModal && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Vehicle Charter Booking">
          <form onSubmit={handleCreate} className="space-y-4">
            <Input
              label="Customer Name *"
              value={form.customerDetails.fullName}
              onChange={(e) => setForm({ ...form, customerDetails: { ...form.customerDetails, fullName: e.target.value } })}
              required
            />
            <Input
              label="Customer Phone *"
              value={form.customerDetails.phone}
              onChange={(e) => setForm({ ...form, customerDetails: { ...form.customerDetails, phone: e.target.value } })}
              required
            />
            <Select
              label="Assign Vehicle"
              value={form.vehicleId}
              onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
            >
              <option value="">-- Select Vehicle --</option>
              {vehicles.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.make} {v.model} ({v.registrationNumber})
                </option>
              ))}
            </Select>
            <Input
              label="Pickup Location"
              value={form.pickupLocation}
              onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })}
            />
            <Input
              label="Drop Location"
              value={form.dropLocation}
              onChange={(e) => setForm({ ...form, dropLocation: e.target.value })}
            />
            <Input
              label="Pickup Date"
              type="date"
              value={form.pickupDate}
              onChange={(e) => setForm({ ...form, pickupDate: e.target.value })}
            />
            <Input
              label="Rental Price (₹) *"
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value), paidAmount: Number(e.target.value) })}
              required
            />
            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Confirm Vehicle Booking
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
