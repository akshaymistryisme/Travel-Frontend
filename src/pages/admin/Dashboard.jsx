import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Table } from '../../components/common/Table';
import { LoadingState } from '../../components/common/LoadingState';
import {
  BookmarkCheck,
  Compass,
  Bus,
  Users,
  CreditCard,
  TrendingUp,
  Calendar,
  Eye,
  Plus,
} from 'lucide-react';

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/reports/dashboard');
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingState message="Loading dashboard statistics..." />;
  if (!data) return <div className="p-8 text-center text-xs text-gray-500">Failed to load dashboard statistics.</div>;

  const { summary, upcomingSchedules, recentBookings } = data;

  const cards = [
    { title: "Today's Bookings", value: summary.todayBookings, icon: BookmarkCheck, color: 'text-blue-600 bg-blue-50 border-blue-100' },
    { title: 'Upcoming Tours', value: summary.upcomingTours, icon: Compass, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
    { title: 'Available Vehicles', value: summary.availableVehicles, icon: Bus, color: 'text-purple-600 bg-purple-50 border-purple-100' },
    { title: 'Total Customers', value: summary.totalCustomers, icon: Users, color: 'text-sky-600 bg-sky-50 border-sky-100' },
    { title: 'Pending Payments', value: `₹${summary.pendingPayments?.toLocaleString()}`, icon: CreditCard, color: 'text-amber-600 bg-amber-50 border-amber-100' },
    { title: 'Total Revenue', value: `₹${summary.totalRevenue?.toLocaleString()}`, icon: TrendingUp, color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
  ];

  return (
    <div className="space-y-8">
      {/* Page Title Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Operations & Booking Dashboard</h1>
          <p className="text-xs text-gray-500 mt-1">Real-time status of tours, vehicle seat inventories, and customer bookings</p>
        </div>
        <div className="flex gap-2">
          <Link to="/tours/create">
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-2xs">
              <Plus className="h-4 w-4" /> Create New Tour
            </span>
          </Link>
        </div>
      </div>

      {/* Summary Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white rounded-2xl p-4 border border-gray-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500 truncate">{card.title}</span>
                <div className={`p-2 rounded-xl border ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="text-xl font-extrabold text-gray-900 tracking-tight">{card.value}</div>
            </div>
          );
        })}
      </div>

      {/* Upcoming Tours & Seat Occupancy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Upcoming Tour Departures" subtitle="Live seat inventory tracking">
          {upcomingSchedules && upcomingSchedules.length > 0 ? (
            <div className="space-y-4">
              {upcomingSchedules.map((sched) => {
                const total = sched.seatInventory?.totalSeats || 50;
                const booked = sched.seatInventory?.bookedSeats || 0;
                const pct = total > 0 ? Math.round((booked / total) * 100) : 0;

                return (
                  <div key={sched._id} className="bg-gray-50 p-4 rounded-xl border border-gray-200/80 space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-xs text-gray-900">{sched.tourName || 'Tour Package'}</h4>
                        <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5">
                          <Calendar className="h-3.5 w-3.5 text-blue-500" />
                          <span>{new Date(sched.departureDate).toLocaleDateString()} at {sched.departureTime}</span>
                        </div>
                      </div>
                      <Badge variant={pct >= 90 ? 'danger' : pct >= 50 ? 'warning' : 'success'}>
                        {booked}/{total} Seats ({pct}%)
                      </Badge>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full transition-all ${pct >= 90 ? 'bg-rose-500' : pct >= 50 ? 'bg-amber-500' : 'bg-blue-600'}`}
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-gray-500">No upcoming schedules found.</p>
          )}
        </Card>

        {/* Recent Bookings */}
        <Card title="Recent Bookings" subtitle="Latest tour & vehicle reservations">
          <Table headers={['Booking #', 'Customer', 'Tour / Vehicle', 'Amount', 'Status', 'Action']}>
            {recentBookings && recentBookings.length > 0 ? (
              recentBookings.map((b) => (
                <tr key={b._id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-mono font-bold text-xs text-blue-600">{b.bookingNumber}</td>
                  <td className="px-6 py-3 font-medium">{b.customer ? b.customer.fullName : 'Guest'}</td>
                  <td className="px-6 py-3 text-xs text-gray-600 truncate max-w-[140px]">
                    {b.tour ? b.tour.tourName : 'Vehicle Booking'}
                  </td>
                  <td className="px-6 py-3 font-bold">₹{b.totalAmount?.toLocaleString()}</td>
                  <td className="px-6 py-3">
                    <Badge variant={b.bookingStatus === 'confirmed' ? 'success' : 'warning'}>
                      {b.bookingStatus}
                    </Badge>
                  </td>
                  <td className="px-6 py-3">
                    <Link to={`/bookings/${b._id}`} className="text-blue-600 hover:text-blue-800 p-1">
                      <Eye className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-xs text-gray-500">
                  No recent bookings recorded.
                </td>
              </tr>
            )}
          </Table>
        </Card>
      </div>
    </div>
  );
};
