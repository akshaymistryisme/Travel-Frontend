import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { DeleteConfirmationModal } from '../../components/common/DeleteConfirmationModal';
import { Plus, Trash2 } from 'lucide-react';

export const SchedulesList = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  // Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const res = await api.get('/schedules');
      if (res.success) setSchedules(res.schedules);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (sched) => {
    setSelectedSchedule(sched);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedSchedule) return;
    setDeleting(true);
    try {
      await api.delete(`/schedules/${selectedSchedule._id}`);
      setSchedules(schedules.filter((s) => s._id !== selectedSchedule._id));
      setDeleteModalOpen(false);
      setSelectedSchedule(null);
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
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Tour Departure Schedules</h1>
          <p className="text-xs text-gray-500 mt-1">Schedule departures, assign vehicles & drivers, track seat inventories</p>
        </div>
        <Link to="/schedules/create">
          <Button variant="primary" size="md" className="gap-1.5">
            <Plus className="h-4 w-4" /> Schedule New Departure
          </Button>
        </Link>
      </div>

      <Card>
        {loading ? (
          <LoadingState message="Loading departure schedules..." />
        ) : (
          <Table headers={['Tour Name', 'Departure Date / Time', 'Assigned Vehicle', 'Driver', 'Seat Occupancy', 'Status', 'Actions']}>
            {schedules.map((sched) => {
              const booked = sched.seatInventory?.bookedSeats || 0;
              const total = sched.seatInventory?.totalSeats || sched.capacity || 50;

              return (
                <tr key={sched._id} className="hover:bg-gray-50/80">
                  <td className="px-6 py-3 font-semibold text-gray-900">{sched.tourName || sched.tour?.tourName}</td>
                  <td className="px-6 py-3 text-xs text-gray-600">
                    <div className="font-semibold text-gray-800">
                      {new Date(sched.departureDate).toLocaleDateString()}
                    </div>
                    <span className="text-gray-400">{sched.departureTime}</span>
                  </td>
                  <td className="px-6 py-3 text-xs text-gray-700 font-medium">
                    {sched.vehicle ? sched.vehicle.make + ' (' + sched.vehicle.registrationNumber + ')' : 'Unassigned'}
                  </td>
                  <td className="px-6 py-3 text-xs text-gray-600">
                    {sched.driver ? sched.driver.name : 'Unassigned'}
                  </td>
                  <td className="px-6 py-3">
                    <Badge variant={booked >= total ? 'danger' : 'success'}>
                      {booked} / {total} Booked
                    </Badge>
                  </td>
                  <td className="px-6 py-3">
                    <Badge variant={sched.status === 'open' ? 'success' : 'warning'}>{sched.status}</Badge>
                  </td>
                  <td className="px-6 py-3">
                    <button
                      type="button"
                      onClick={() => openDeleteModal(sched)}
                      className="text-gray-400 hover:text-rose-600 p-1 transition-colors"
                      title="Delete Departure Schedule"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>

      {deleteModalOpen && selectedSchedule && (
        <DeleteConfirmationModal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete Departure Schedule?"
          itemName={`${selectedSchedule.tourName || 'Tour'} — ${new Date(selectedSchedule.departureDate).toLocaleDateString()}`}
          description="This will cancel and permanently remove this tour departure schedule."
          loading={deleting}
        />
      )}
    </div>
  );
};
