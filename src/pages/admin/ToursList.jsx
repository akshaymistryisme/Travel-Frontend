import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { DeleteConfirmationModal } from '../../components/common/DeleteConfirmationModal';
import { Plus, Search, Edit3, Trash2 } from 'lucide-react';

export const ToursList = () => {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedTour, setSelectedTour] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchTours();
  }, []);

  const fetchTours = async () => {
    try {
      const res = await api.get('/tours');
      if (res.success) setTours(res.tours);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (tour) => {
    setSelectedTour(tour);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedTour) return;
    setDeleting(true);
    try {
      await api.delete(`/tours/${selectedTour._id}`);
      setTours(tours.filter((t) => t._id !== selectedTour._id));
      setDeleteModalOpen(false);
      setSelectedTour(null);
    } catch (err) {
      alert(err.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = tours.filter(
    (t) =>
      t.tourName.toLowerCase().includes(search.toLowerCase()) ||
      t.tourCode.toLowerCase().includes(search.toLowerCase()) ||
      t.startingPoint.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Tour Packages & Itineraries</h1>
          <p className="text-xs text-gray-500 mt-1">Manage tours, duration, pricing, and visual day-by-day itineraries</p>
        </div>
        <Link to="/tours/create">
          <Button variant="primary" size="md" className="gap-1.5">
            <Plus className="h-4 w-4" /> Create New Tour
          </Button>
        </Link>
      </div>

      <Card>
        <div className="mb-4 max-w-sm">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by tour name, code or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading tour catalog..." />
        ) : (
          <Table headers={['Tour Code', 'Tour Name', 'Starting City', 'Duration', 'Price / Person', 'Status', 'Actions']}>
            {filtered.map((tour) => (
              <tr key={tour._id} className="hover:bg-gray-50/80">
                <td className="px-6 py-3 font-mono font-bold text-xs text-blue-600">{tour.tourCode}</td>
                <td className="px-6 py-3 font-semibold text-gray-900">{tour.tourName}</td>
                <td className="px-6 py-3 text-xs text-gray-600">{tour.startingPoint}</td>
                <td className="px-6 py-3 text-xs text-gray-600">
                  {tour.durationDays}D / {tour.durationNights}N
                </td>
                <td className="px-6 py-3 font-bold text-gray-900">₹{tour.adultPrice?.toLocaleString()}</td>
                <td className="px-6 py-3">
                  <Badge variant={tour.status === 'active' ? 'success' : 'default'}>{tour.status}</Badge>
                </td>
                <td className="px-6 py-3">
                  <div className="flex items-center gap-2">
                    <Link to={`/tours/${tour._id}/edit`} className="text-gray-500 hover:text-blue-600 p-1">
                      <Edit3 className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openDeleteModal(tour)}
                      className="text-gray-400 hover:text-rose-600 p-1 transition-colors"
                      title="Delete Tour"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {/* Reusable Custom Delete Confirmation Modal */}
      {deleteModalOpen && selectedTour && (
        <DeleteConfirmationModal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete Tour Package?"
          itemName={selectedTour.tourName}
          description="This will permanently delete this tour package and all its associated day-by-day itineraries."
          loading={deleting}
        />
      )}
    </div>
  );
};
