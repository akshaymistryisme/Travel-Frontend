import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Input, Select } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { ArrowLeft, Save } from 'lucide-react';

export const ScheduleForm = () => {
  const navigate = useNavigate();

  const [tours, setTours] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [seatMaps, setSeatMaps] = useState([]);

  const [form, setForm] = useState({
    tour: '',
    departureDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    departureTime: '06:00 AM',
    returnDate: new Date(Date.now() + 9 * 86400000).toISOString().split('T')[0],
    returnTime: '10:00 PM',
    startingPoint: 'Vadodara Railway Station',
    endingPoint: 'Vadodara Bus Terminus',
    vehicle: '',
    driver: '',
    seatMap: '',
    price: 6999,
    capacity: 56,
    status: 'open',
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchOptions();
  }, []);

  const fetchOptions = async () => {
    try {
      const [tRes, vRes, dRes, smRes] = await Promise.all([
        api.get('/tours?status=active'),
        api.get('/vehicles'),
        api.get('/drivers'),
        api.get('/seat-maps'),
      ]);

      if (tRes.success && tRes.tours.length > 0) {
        setTours(tRes.tours);
        setForm((f) => ({ ...f, tour: tRes.tours[0]._id, price: tRes.tours[0].adultPrice }));
      }
      if (vRes.success) setVehicles(vRes.vehicles);
      if (dRes.success) setDrivers(dRes.drivers);
      if (smRes.success) setSeatMaps(smRes.seatMaps);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/schedules', form);
      if (res.success) {
        navigate('/schedules');
      }
    } catch (err) {
      alert(err.message || 'Failed to create schedule');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" size="sm" onClick={() => navigate('/schedules')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-extrabold text-gray-900">Schedule New Tour Departure</h1>
        </div>
        <Button type="submit" variant="primary" loading={saving} className="gap-1.5">
          <Save className="h-4 w-4" /> Save Departure Schedule
        </Button>
      </div>

      <Card title="Departure & Vehicle Assignment">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Select Tour Package *"
            value={form.tour}
            onChange={(e) => {
              const selectedTour = tours.find((t) => t._id === e.target.value);
              setForm({
                ...form,
                tour: e.target.value,
                price: selectedTour ? selectedTour.adultPrice : form.price,
                startingPoint: selectedTour ? selectedTour.startingPoint : form.startingPoint,
              });
            }}
            required
          >
            {tours.map((t) => (
              <option key={t._id} value={t._id}>
                {t.tourName} ({t.tourCode})
              </option>
            ))}
          </Select>

          <Input
            label="Price per Seat (₹) *"
            type="number"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            required
          />

          <Input
            label="Departure Date *"
            type="date"
            value={form.departureDate}
            onChange={(e) => setForm({ ...form, departureDate: e.target.value })}
            required
          />

          <Input
            label="Departure Time *"
            value={form.departureTime}
            onChange={(e) => setForm({ ...form, departureTime: e.target.value })}
            required
          />

          <Input
            label="Return Date *"
            type="date"
            value={form.returnDate}
            onChange={(e) => setForm({ ...form, returnDate: e.target.value })}
            required
          />

          <Input
            label="Return Time *"
            value={form.returnTime}
            onChange={(e) => setForm({ ...form, returnTime: e.target.value })}
            required
          />

          <Input
            label="Starting Location *"
            value={form.startingPoint}
            onChange={(e) => setForm({ ...form, startingPoint: e.target.value })}
            required
          />

          <Input
            label="Ending Location *"
            value={form.endingPoint}
            onChange={(e) => setForm({ ...form, endingPoint: e.target.value })}
            required
          />

          <Select
            label="Assign Vehicle"
            value={form.vehicle}
            onChange={(e) => {
              const selectedV = vehicles.find((v) => v._id === e.target.value);
              setForm({
                ...form,
                vehicle: e.target.value,
                capacity: selectedV ? selectedV.passengerCapacity : form.capacity,
                seatMap: selectedV && selectedV.seatMap ? selectedV.seatMap._id : form.seatMap,
              });
            }}
          >
            <option value="">-- Select Vehicle --</option>
            {vehicles.map((v) => (
              <option key={v._id} value={v._id}>
                {v.make} {v.model} ({v.registrationNumber} - {v.passengerCapacity} Seats)
              </option>
            ))}
          </Select>

          <Select
            label="Assign Driver"
            value={form.driver}
            onChange={(e) => setForm({ ...form, driver: e.target.value })}
          >
            <option value="">-- Select Driver --</option>
            {drivers.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} ({d.phone})
              </option>
            ))}
          </Select>

          <Select
            label="Interactive Seat Map Layout"
            value={form.seatMap}
            onChange={(e) => setForm({ ...form, seatMap: e.target.value })}
          >
            <option value="">-- Select Seat Map Layout --</option>
            {seatMaps.map((sm) => (
              <option key={sm._id} value={sm._id}>
                {sm.name} ({sm.totalSeats} Seats)
              </option>
            ))}
          </Select>

          <Select
            label="Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="open">Open for Booking</option>
            <option value="scheduled">Scheduled</option>
            <option value="full">Full</option>
            <option value="started">Started</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </Select>
        </div>
      </Card>
    </form>
  );
};
