import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { BarChart3, TrendingUp, Compass, Bus, Users, PieChart } from 'lucide-react';

export const Reports = () => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await api.get('/reports');
      if (res.success) setReports(res.reports);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingState message="Calculating analytical business reports..." />;
  if (!reports) return <div className="p-8 text-center text-xs text-gray-500">Failed to load reports.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Operations & Financial Reports</h1>
        <p className="text-xs text-gray-500 mt-1">Overall tour utilization, seat occupancy rate, revenue breakdown & cancel statistics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500 font-semibold uppercase">Total Revenue</span>
            <TrendingUp className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-gray-900">₹{reports.totalRevenue?.toLocaleString()}</div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500 font-semibold uppercase">Total Bookings</span>
            <Compass className="h-5 w-5 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-gray-900">{reports.totalBookings}</div>
          <div className="text-xs text-gray-500 mt-1">Tour: {reports.tourBookings} | Vehicle: {reports.vehicleBookings}</div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500 font-semibold uppercase">Seat Occupancy Rate</span>
            <PieChart className="h-5 w-5 text-purple-600" />
          </div>
          <div className="text-2xl font-extrabold text-purple-600">{reports.occupancyRate}</div>
          <div className="text-xs text-gray-500 mt-1">{reports.bookedSeats} / {reports.totalSeats} seats filled</div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500 font-semibold uppercase">Cancelled Bookings</span>
            <BarChart3 className="h-5 w-5 text-rose-500" />
          </div>
          <div className="text-2xl font-extrabold text-rose-600">{reports.cancelledBookings}</div>
        </Card>
      </div>
    </div>
  );
};
