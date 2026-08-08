import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { CreditCard, Calendar } from 'lucide-react';

export const PaymentsList = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const res = await api.get('/payments');
      if (res.success) setPayments(res.payments);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Payment Audit Trail</h1>
          <p className="text-xs text-gray-500 mt-1">Recorded customer payments via Cash, UPI, Cards and Bank Transfers</p>
        </div>
      </div>

      <Card>
        {loading ? (
          <LoadingState message="Loading payment transactions..." />
        ) : (
          <Table headers={['Txn Ref #', 'Booking #', 'Customer Name', 'Amount Paid', 'Payment Method', 'Date', 'Status']}>
            {payments.map((p) => (
              <tr key={p._id} className="hover:bg-gray-50/80">
                <td className="px-6 py-3 font-mono font-bold text-xs text-blue-600">{p.transactionReference}</td>
                <td className="px-6 py-3 font-mono text-xs text-gray-800">
                  {p.booking ? p.booking.bookingNumber : 'N/A'}
                </td>
                <td className="px-6 py-3 font-semibold text-gray-900">{p.customer ? p.customer.fullName : 'Guest'}</td>
                <td className="px-6 py-3 font-extrabold text-emerald-600">₹{p.amount?.toLocaleString()}</td>
                <td className="px-6 py-3 text-xs uppercase font-semibold text-gray-700">{p.paymentMethod}</td>
                <td className="px-6 py-3 text-xs text-gray-500">
                  {new Date(p.paymentDate).toLocaleDateString()}
                </td>
                <td className="px-6 py-3">
                  <Badge variant={p.status === 'paid' ? 'success' : 'warning'}>{p.status}</Badge>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
};
