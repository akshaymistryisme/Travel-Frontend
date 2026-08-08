import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { DeleteConfirmationModal } from '../../components/common/DeleteConfirmationModal';
import { Plus, Grid, Edit3, Trash2 } from 'lucide-react';

export const SeatMapsList = () => {
  const [seatMaps, setSeatMaps] = useState([]);
  const [loading, setLoading] = useState(true);

  // Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedSeatMap, setSelectedSeatMap] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchSeatMaps();
  }, []);

  const fetchSeatMaps = async () => {
    try {
      const res = await api.get('/seat-maps');
      if (res.success) setSeatMaps(res.seatMaps);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (sm) => {
    setSelectedSeatMap(sm);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedSeatMap) return;
    setDeleting(true);
    try {
      await api.delete(`/seat-maps/${selectedSeatMap._id}`);
      setSeatMaps(seatMaps.filter((sm) => sm._id !== selectedSeatMap._id));
      setDeleteModalOpen(false);
      setSelectedSeatMap(null);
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
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Seat Map Layout Builder</h1>
          <p className="text-xs text-gray-500 mt-1">Design visual seating arrangements for 56-seater buses, 17-seater tempos, and cars</p>
        </div>
        <Link to="/seat-maps/create">
          <Button variant="primary" size="md" className="gap-1.5">
            <Plus className="h-4 w-4" /> Design New Seat Map
          </Button>
        </Link>
      </div>

      <Card>
        {loading ? (
          <LoadingState message="Loading seat map templates..." />
        ) : (
          <Table headers={['Layout Name', 'Grid Dimensions', 'Total Seats', 'Default', 'Actions']}>
            {seatMaps.map((sm) => (
              <tr key={sm._id} className="hover:bg-gray-50/80">
                <td className="px-6 py-3 font-semibold text-gray-900 flex items-center gap-2">
                  <Grid className="h-4 w-4 text-blue-600" />
                  {sm.name}
                </td>
                <td className="px-6 py-3 text-xs text-gray-600">
                  {sm.totalRows} Rows × {sm.totalCols} Cols
                </td>
                <td className="px-6 py-3 font-bold text-gray-900">{sm.totalSeats} Seats</td>
                <td className="px-6 py-3">
                  <Badge variant={sm.isDefault ? 'success' : 'default'}>
                    {sm.isDefault ? 'Default' : 'Custom'}
                  </Badge>
                </td>
                <td className="px-6 py-3">
                  <div className="flex items-center gap-2">
                    <Link to={`/seat-maps/${sm._id}`} className="text-gray-500 hover:text-blue-600 p-1">
                      <Edit3 className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openDeleteModal(sm)}
                      className="text-gray-400 hover:text-rose-600 p-1 transition-colors"
                      title="Delete Seat Map Layout"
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

      {deleteModalOpen && selectedSeatMap && (
        <DeleteConfirmationModal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete Seat Layout Template?"
          itemName={selectedSeatMap.name}
          description="This will remove this seat layout configuration template."
          loading={deleting}
        />
      )}
    </div>
  );
};
