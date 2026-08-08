import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { Users, Search, Eye } from 'lucide-react';

export const CustomersList = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/customers');
      if (res.success) setCustomers(res.customers);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = customers.filter(
    (c) =>
      c.fullName.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      (c.city && c.city.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Customer Records</h1>
          <p className="text-xs text-gray-500 mt-1">Directory of all registered passengers, tour histories, and emergency contacts</p>
        </div>
      </div>

      <Card>
        <div className="mb-4 max-w-sm">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search customer name, phone or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading customer directory..." />
        ) : (
          <Table headers={['Customer Name', 'Phone Number', 'Email', 'City / State', 'Emergency Contact', 'Action']}>
            {filtered.map((c) => (
              <tr key={c._id} className="hover:bg-gray-50/80">
                <td className="px-6 py-3 font-semibold text-gray-900 flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  {c.fullName}
                </td>
                <td className="px-6 py-3 text-xs text-gray-700 font-medium">+91 {c.phone}</td>
                <td className="px-6 py-3 text-xs text-gray-500">{c.email || '-'}</td>
                <td className="px-6 py-3 text-xs text-gray-600">{c.city || 'Vadodara'}, {c.state || 'Gujarat'}</td>
                <td className="px-6 py-3 text-xs text-gray-500">
                  {c.emergencyContact ? `${c.emergencyContact.name || ''} (${c.emergencyContact.phone || ''})` : '-'}
                </td>
                <td className="px-6 py-3">
                  <Link to={`/customers/${c._id}`} className="text-blue-600 hover:underline text-xs font-medium flex items-center gap-1">
                    <Eye className="h-4 w-4" /> Profile & History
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
