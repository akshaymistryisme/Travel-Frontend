import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { Save, Building2 } from 'lucide-react';

export const Settings = () => {
  const [form, setForm] = useState({
    companyName: 'Travelia Operations & Tour Portal',
    address: 'Vadodara, Gujarat, India',
    phone: '+91 9876543210',
    email: 'support@travelia.com',
    currency: 'INR',
    currencySymbol: '₹',
    taxPercentage: 5,
    bookingPrefix: 'TRV-',
    cancellationSettings: 'Full refund if cancelled 72h prior to departure.',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.success && res.settings) setForm(res.settings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', form);
      alert('Company settings updated successfully!');
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState message="Loading portal settings..." />;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Portal & Business Settings</h1>
          <p className="text-xs text-gray-500 mt-1">Configure company name, currency, tax rates, and cancellation policies</p>
        </div>
        <Button type="submit" variant="primary" loading={saving} className="gap-1.5">
          <Save className="h-4 w-4" /> Save Settings
        </Button>
      </div>

      <Card title="Company Profile & Ticket Vouchers">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Company Name *"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            required
          />
          <Input
            label="Support Phone Number *"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            required
          />
          <Input
            label="Support Email *"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input
            label="Booking Code Prefix *"
            value={form.bookingPrefix}
            onChange={(e) => setForm({ ...form, bookingPrefix: e.target.value })}
            required
          />
          <Input
            label="Currency Symbol"
            value={form.currencySymbol}
            onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
          />
          <Input
            label="GST / Tax Percentage (%)"
            type="number"
            value={form.taxPercentage}
            onChange={(e) => setForm({ ...form, taxPercentage: Number(e.target.value) })}
          />
        </div>

        <div className="mt-4 space-y-4">
          <Input
            label="Office Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <Input
            label="Cancellation Policy Description"
            value={form.cancellationSettings}
            onChange={(e) => setForm({ ...form, cancellationSettings: e.target.value })}
          />
        </div>
      </Card>
    </form>
  );
};
