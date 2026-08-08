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
import { Plus, Trash2 } from 'lucide-react';

export const VehiclesList = () => {
  const [vehicles, setVehicles] = useState([]);
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [seatMaps, setSeatMaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    vehicleType: '',
    registrationNumber: '',
    make: 'Volvo',
    model: 'B11R',
    passengerCapacity: 56,
    seatMap: '',
    status: 'available',
  });

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const [vRes, vtRes, smRes] = await Promise.all([
        api.get('/vehicles'),
        api.get('/vehicle-types'),
        api.get('/seat-maps'),
      ]);

      if (vRes.success) setVehicles(vRes.vehicles);
      if (vtRes.success) {
        setVehicleTypes(vtRes.vehicleTypes);
        if (vtRes.vehicleTypes.length > 0) {
          setForm((f) => ({ ...f, vehicleType: vtRes.vehicleTypes[0]._id }));
        }
      }
      if (smRes.success) setSeatMaps(smRes.seatMaps);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/vehicles', form);
      if (res.success) {
        setShowModal(false);
        fetchVehicles();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const openDeleteModal = (vehicle) => {
    setSelectedVehicle(vehicle);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedVehicle) return;
    setDeleting(true);
    try {
      await api.delete(`/vehicles/${selectedVehicle._id}`);
      setVehicles(vehicles.filter((v) => v._id !== selectedVehicle._id));
      setDeleteModalOpen(false);
      setSelectedVehicle(null);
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
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Vehicle Fleet Management</h1>
          <p className="text-xs text-gray-500 mt-1">Manage buses, tempo travellers, sedans and linked seat layouts</p>
        </div>
        <Button variant="primary" size="md" onClick={() => setShowModal(true)} className="gap-1.5">
          <Plus className="h-4 w-4" /> Add Vehicle
        </Button>
      </div>

      <Card>
        {loading ? (
          <LoadingState message="Loading fleet vehicles..." />
        ) : (
          <Table headers={['Registration #', 'Make & Model', 'Capacity', 'Seat Layout', 'Status', 'Actions']}>
            {vehicles.map((v) => (
              <tr key={v._id} className="hover:bg-gray-50/80">
                <td className="px-6 py-3 font-mono font-bold text-xs text-blue-600">{v.registrationNumber}</td>
                <td className="px-6 py-3 font-semibold text-gray-900">
                  {v.make} {v.model}
                </td>
                <td className="px-6 py-3 text-xs font-semibold text-gray-700">{v.passengerCapacity} Passengers</td>
                <td className="px-6 py-3 text-xs text-gray-600">
                  {v.seatMap ? v.seatMap.name : 'No Seat Map'}
                </td>
                <td className="px-6 py-3">
                  <Badge variant={v.status === 'available' ? 'success' : 'warning'}>{v.status}</Badge>
                </td>
                <td className="px-6 py-3">
                  <button
                    type="button"
                    onClick={() => openDeleteModal(v)}
                    className="text-gray-400 hover:text-rose-600 p-1 transition-colors"
                    title="Delete Vehicle"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {/* Add Modal */}
      {showModal && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Fleet Vehicle">
          <form onSubmit={handleCreate} className="space-y-4">
            <Input
              label="Registration Number *"
              placeholder="e.g. GJ-06-VB-5656"
              value={form.registrationNumber}
              onChange={(e) => setForm({ ...form, registrationNumber: e.target.value.toUpperCase() })}
              required
            />
            <Select
              label="Vehicle Category *"
              value={form.vehicleType}
              onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
              required
            >
              {vehicleTypes.map((vt) => (
                <option key={vt._id} value={vt._id}>
                  {vt.name} ({vt.passengerCapacity} Seats)
                </option>
              ))}
            </Select>
            <Input
              label="Make (Brand) *"
              placeholder="Volvo / Force / Maruti"
              value={form.make}
              onChange={(e) => setForm({ ...form, make: e.target.value })}
              required
            />
            <Input
              label="Model Name *"
              placeholder="B11R / Traveller / Dzire"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              required
            />
            <Input
              label="Passenger Capacity *"
              type="number"
              value={form.passengerCapacity}
              onChange={(e) => setForm({ ...form, passengerCapacity: Number(e.target.value) })}
              required
            />
            <Select
              label="Assign Seat Map Layout"
              value={form.seatMap}
              onChange={(e) => setForm({ ...form, seatMap: e.target.value })}
            >
              <option value="">-- None --</option>
              {seatMaps.map((sm) => (
                <option key={sm._id} value={sm._id}>
                  {sm.name} ({sm.totalSeats} Seats)
                </option>
              ))}
            </Select>
            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Add Vehicle
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && selectedVehicle && (
        <DeleteConfirmationModal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete Fleet Vehicle?"
          itemName={`${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.registrationNumber})`}
          description="This will permanently remove this vehicle from your fleet management database."
          loading={deleting}
        />
      )}
    </div>
  );
};
