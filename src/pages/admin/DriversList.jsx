import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input, Select } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { LoadingState } from '../../components/common/LoadingState';
import { DeleteConfirmationModal } from '../../components/common/DeleteConfirmationModal';
import { Plus, UserCheck, Trash2 } from 'lucide-react';

export const DriversList = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    name: 'Ramesh Sharma',
    phone: '9988776655',
    email: 'ramesh.driver@travelportal.com',
    licenseNumber: 'GJ0620200012345',
    address: 'Sayajigunj, Vadodara',
    status: 'available',
  });

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      const res = await api.get('/drivers');
      if (res.success) setDrivers(res.drivers);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/drivers', form);
      if (res.success) {
        setShowModal(false);
        fetchDrivers();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const openDeleteModal = (driver) => {
    setSelectedDriver(driver);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedDriver) return;
    setDeleting(true);
    try {
      await api.delete(`/drivers/${selectedDriver._id}`);
      setDrivers(drivers.filter((d) => d._id !== selectedDriver._id));
      setDeleteModalOpen(false);
      setSelectedDriver(null);
    } catch (err) {
      alert(err.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Driver Management</h1>
          <p className="text-xs text-gray-500 mt-1">Manage assigned drivers, mobile contact, and driving licenses</p>
        </div>
        <Button variant="primary" size="md" onClick={() => setShowModal(true)} className="gap-1.5">
          <Plus className="h-4 w-4" /> Add Driver
        </Button>
      </div>

      <Card>
        {loading ? (
          <LoadingState message="Loading registered drivers..." />
        ) : (
          <Table headers={['Driver Name', 'Phone Number', 'Driving License', 'Address', 'Status', 'Actions']}>
            {drivers.map((d) => (
              <tr key={d._id} className="hover:bg-gray-50/80">
                <td className="px-6 py-3 font-semibold text-gray-900 flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-600" />
                  {d.name}
                </td>
                <td className="px-6 py-3 text-xs text-gray-600">+91 {d.phone}</td>
                <td className="px-6 py-3 font-mono font-bold text-xs text-gray-800">{d.licenseNumber}</td>
                <td className="px-6 py-3 text-xs text-gray-500">{d.address || '-'}</td>
                <td className="px-6 py-3">
                  <Badge variant={d.status === 'available' ? 'success' : 'warning'}>{d.status}</Badge>
                </td>
                <td className="px-6 py-3">
                  <button
                    type="button"
                    onClick={() => openDeleteModal(d)}
                    className="text-gray-400 hover:text-rose-600 p-1 transition-colors"
                    title="Delete Driver"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {showModal && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Driver">
          <form onSubmit={handleCreate} className="space-y-4">
            <Input
              label="Full Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <Input
              label="Phone Number *"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
            <Input
              label="Email Address"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="License Number *"
              value={form.licenseNumber}
              onChange={(e) => setForm({ ...form, licenseNumber: e.target.value.toUpperCase() })}
              required
            />
            <Input
              label="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Driver
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {deleteModalOpen && selectedDriver && (
        <DeleteConfirmationModal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete Driver Profile?"
          itemName={`${selectedDriver.name} (${selectedDriver.phone})`}
          description="This will permanently delete this driver's record."
          loading={deleting}
        />
      )}
    </div>
  );
};
