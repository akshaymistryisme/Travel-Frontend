import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { ArrowLeft, User, Phone, Mail, MapPin, Calendar, BookmarkCheck } from 'lucide-react';

export const CustomerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomerProfile();
  }, [id]);

  const fetchCustomerProfile = async () => {
    try {
      const res = await api.get(`/customers/${id}`);
      if (res.success) {
        setCustomer(res.customer);
        setBookings(res.bookings || []);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingState message="Loading customer profile..." />;
  if (!customer) return <div className="p-8 text-center text-xs text-gray-500">Customer not found.</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => navigate('/customers')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-xl font-extrabold text-gray-900">Customer Profile: {customer.fullName}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="Personal Details">
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2 text-gray-700">
              <User className="h-4 w-4 text-blue-500" />
              <span>Full Name: <strong className="text-gray-900">{customer.fullName}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Phone className="h-4 w-4 text-emerald-500" />
              <span>Mobile Phone: <strong className="text-gray-900">+91 {customer.phone}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Mail className="h-4 w-4 text-purple-500" />
              <span>Email: <strong className="text-gray-900">{customer.email || 'N/A'}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <MapPin className="h-4 w-4 text-rose-500" />
              <span>City / State: <strong className="text-gray-900">{customer.city || 'Vadodara'}, {customer.state || 'Gujarat'}</strong></span>
            </div>
          </div>
        </Card>

        <Card title="Booking Summary History" className="md:col-span-2">
          <Table headers={['Booking #', 'Tour / Vehicle', 'Seats', 'Amount', 'Status', 'Action']}>
            {bookings.length > 0 ? (
              bookings.map((b) => (
                <tr key={b._id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-mono font-bold text-xs text-blue-600">{b.bookingNumber}</td>
                  <td className="px-6 py-3 font-medium text-gray-900">{b.tour ? b.tour.tourName : 'Vehicle Booking'}</td>
                  <td className="px-6 py-3 text-xs font-mono font-bold text-gray-800">
                    {b.seats && b.seats.length > 0 ? b.seats.join(', ') : '-'}
                  </td>
                  <td className="px-6 py-3 font-bold text-gray-900">₹{b.totalAmount?.toLocaleString()}</td>
                  <td className="px-6 py-3">
                    <Badge variant={b.bookingStatus === 'confirmed' ? 'success' : 'warning'}>
                      {b.bookingStatus}
                    </Badge>
                  </td>
                  <td className="px-6 py-3">
                    <Link to={`/bookings/${b._id}`} className="text-blue-600 hover:underline text-xs">
                      View Ticket
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-xs text-gray-500">
                  No booking history found for this customer.
                </td>
              </tr>
            )}
          </Table>
        </Card>
      </div>
    </div>
  );
};
