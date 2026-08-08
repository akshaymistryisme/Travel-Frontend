import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { SeatMapDesigner } from '../../components/seatMap/SeatMapDesigner';
import { LoadingState } from '../../components/common/LoadingState';

export const SeatMapForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      fetchSeatMap();
    }
  }, [id]);

  const fetchSeatMap = async () => {
    try {
      const res = await api.get(`/seat-maps/${id}`);
      if (res.success) setInitialData(res.seatMap);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (seatMapData) => {
    try {
      if (isEdit) {
        await api.put(`/seat-maps/${id}`, seatMapData);
      } else {
        await api.post('/seat-maps', seatMapData);
      }
      navigate('/seat-maps');
    } catch (err) {
      alert(err.message || 'Failed to save seat layout');
    }
  };

  if (loading) return <LoadingState message="Loading seat map configuration..." />;

  return (
    <div className="max-w-4xl mx-auto">
      <SeatMapDesigner
        initialData={initialData}
        onSave={handleSave}
        onCancel={() => navigate('/seat-maps')}
      />
    </div>
  );
};
