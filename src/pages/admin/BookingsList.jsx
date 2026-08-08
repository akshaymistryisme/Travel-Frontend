import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { Search, Eye, Filter } from 'lucide-react';

export const BookingsList = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    fetchBookings();
  }, [filterStatus]);

  const fetchBookings = async () => {
    try {
      const url = filterStatus ? `/bookings?status=${filterStatus}` : '/bookings';
      const res = await api.get(url);
      if (res.success) setBookings(res.bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = bookings.filter(
    (b) =>
      b.bookingNumber.toLowerCase().includes(search.toLowerCase()) ||
      (b.customer && b.customer.fullName.toLowerCase().includes(search.toLowerCase())) ||
      (b.customer && b.customer.phone.includes(search))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Tour & Vehicle Bookings</h1>
          <p className="text-xs text-gray-500 mt-1">Manage reservations, seats, payment status, and passenger vouchers</p>
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="relative max-w-sm w-full">
            <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by booking #, customer name or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs border border-gray-200 rounded-lg py-2 px-3 bg-white focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading booking records..." />
        ) : (
          <Table headers={['Booking #', 'Customer Name', 'Phone', 'Seats', 'Total Amount', 'Payment', 'Status', 'Action']}>
            {filtered.map((b) => (
              <tr key={b._id} className="hover:bg-gray-50/80">
                <td className="px-6 py-3 font-mono font-bold text-xs text-blue-600">{b.bookingNumber}</td>
                <td className="px-6 py-3 font-semibold text-gray-900">{b.customer ? b.customer.fullName : 'Guest'}</td>
                <td className="px-6 py-3 text-xs text-gray-600">+91 {b.customer ? b.customer.phone : 'N/A'}</td>
                <td className="px-6 py-3 text-xs font-mono font-bold text-gray-800">
                  {b.seats && b.seats.length > 0 ? b.seats.join(', ') : 'Vehicle Booking'}
                </td>
                <td className="px-6 py-3 font-bold text-gray-900">₹{b.totalAmount?.toLocaleString()}</td>
                <td className="px-6 py-3">
                  <Badge variant={b.paymentStatus === 'paid' ? 'success' : 'danger'}>
                    {b.paymentStatus}
                  </Badge>
                </td>
                <td className="px-6 py-3">
                  <Badge variant={b.bookingStatus === 'confirmed' ? 'success' : 'warning'}>
                    {b.bookingStatus}
                  </Badge>
                </td>
                <td className="px-6 py-3">
                  <Link to={`/bookings/${b._id}`} className="text-blue-600 hover:underline text-xs font-medium flex items-center gap-1">
                    <Eye className="h-4 w-4" /> View Ticket
                  </Link>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
};
