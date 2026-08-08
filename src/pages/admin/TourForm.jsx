import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Input, Select } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { ItineraryBuilder } from '../../components/itinerary/ItineraryBuilder';
import { LoadingState } from '../../components/common/LoadingState';
import { ArrowLeft, Save } from 'lucide-react';

export const TourForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    tourName: '',
    tourCode: '',
    startingPoint: 'Vadodara, Gujarat',
    destinationName: '',
    shortDescription: '',
    fullDescription: '',
    durationDays: 3,
    durationNights: 2,
    basePrice: 6999,
    adultPrice: 6999,
    childPrice: 4999,
    maxCapacity: 56,
    status: 'active',
    images: ['https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=800&q=80'],
    inclusions: ['AC Transport', '3-Star Hotel Accommodations', 'Breakfast & Dinner'],
    exclusions: ['Personal Expenses'],
  });

  const [itineraryDays, setItineraryDays] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit) {
      fetchTourData();
    }
  }, [id]);

  const fetchTourData = async () => {
    try {
      const res = await api.get(`/tours/${id}`);
      if (res.success) {
        setForm(res.tour);
        setItineraryDays(res.itinerary || []);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let tourId = id;
      if (isEdit) {
        await api.put(`/tours/${id}`, form);
      } else {
        const createRes = await api.post('/tours', form);
        tourId = createRes.tour._id;
      }

      // Save Itinerary Days
      if (itineraryDays.length > 0) {
        await api.post('/itineraries/save', {
          tourId,
          days: itineraryDays,
        });
      }

      navigate('/tours');
    } catch (err) {
      alert(err.message || 'Failed to save tour package');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState message="Loading tour package information..." />;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" size="sm" onClick={() => navigate('/tours')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-extrabold text-gray-900">
            {isEdit ? 'Edit Tour Package' : 'Create New Tour Package'}
          </h1>
        </div>
        <Button type="submit" variant="primary" loading={saving} className="gap-1.5">
          <Save className="h-4 w-4" /> Save Tour Package
        </Button>
      </div>

      <Card title="Basic Tour Information">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Tour Name *"
            placeholder="e.g. Udaipur & Nathdwara Weekend Special"
            value={form.tourName}
            onChange={(e) => setForm({ ...form, tourName: e.target.value })}
            required
          />
          <Input
            label="Tour Code *"
            placeholder="e.g. TRV-UDN-3D2N"
            value={form.tourCode}
            onChange={(e) => setForm({ ...form, tourCode: e.target.value.toUpperCase() })}
            required
          />
          <Input
            label="Starting City *"
            placeholder="Vadodara, Gujarat"
            value={form.startingPoint}
            onChange={(e) => setForm({ ...form, startingPoint: e.target.value })}
            required
          />
          <Input
            label="Duration Days *"
            type="number"
            value={form.durationDays}
            onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })}
            required
          />
          <Input
            label="Duration Nights *"
            type="number"
            value={form.durationNights}
            onChange={(e) => setForm({ ...form, durationNights: Number(e.target.value) })}
            required
          />
          <Select
            label="Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="inactive">Inactive</option>
            <option value="archived">Archived</option>
          </Select>
          <Input
            label="Adult Price (₹) *"
            type="number"
            value={form.adultPrice}
            onChange={(e) => setForm({ ...form, adultPrice: Number(e.target.value), basePrice: Number(e.target.value) })}
            required
          />
          <Input
            label="Child Price (₹)"
            type="number"
            value={form.childPrice}
            onChange={(e) => setForm({ ...form, childPrice: Number(e.target.value) })}
          />
          <Input
            label="Max Vehicle Capacity"
            type="number"
            value={form.maxCapacity}
            onChange={(e) => setForm({ ...form, maxCapacity: Number(e.target.value) })}
          />
        </div>

        <div className="mt-4">
          <Input
            label="Short Description"
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
          />
        </div>
      </Card>

      {/* Visual Itinerary Maker */}
      <Card title="Visual Day-by-Day Itinerary Maker">
        <ItineraryBuilder days={itineraryDays} onChange={setItineraryDays} />
      </Card>
    </form>
  );
};
