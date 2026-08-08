import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { ItineraryView } from '../../components/itinerary/ItineraryView';
import { MapPin, Clock, Calendar, CheckCircle2, XCircle, Bus, ArrowRight, ShieldCheck } from 'lucide-react';

export const TourDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tour, setTour] = useState(null);
  const [itinerary, setItinerary] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTourData();
  }, [id]);

  const fetchTourData = async () => {
    try {
      const tourRes = await api.get(`/tours/${id}`);
      if (tourRes.success) {
        setTour(tourRes.tour);
        setItinerary(tourRes.itinerary || []);
      }

      const schedRes = await api.get(`/schedules?tour=${id}&status=open`);
      if (schedRes.success) {
        setSchedules(schedRes.schedules);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingState message="Loading tour details and departure schedules..." />;
  if (!tour) return <div className="p-8 text-center">Tour package not found.</div>;

  return (
    <div className="min-h-screen bg-gray-50/70">
      <PublicNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Breadcrumb Header */}
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Link to="/" className="hover:underline">Home</Link>
          <span>/</span>
          <span className="text-gray-900 font-semibold">{tour.tourName}</span>
        </div>

        {/* Tour Title & Meta Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xs flex flex-wrap justify-between items-start gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex items-center gap-2">
              <Badge variant="primary">{tour.tourCode}</Badge>
              <Badge variant="success">{tour.tourType || 'Group Tour'}</Badge>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900">{tour.tourName}</h1>
            <p className="text-sm text-gray-600 leading-relaxed">{tour.fullDescription || tour.shortDescription}</p>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-rose-500" />
                <span>Starts: <strong className="text-gray-900">{tour.startingPoint}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-500" />
                <span>Duration: <strong className="text-gray-900">{tour.durationDays} Days / {tour.durationNights} Nights</strong></span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 min-w-[240px] text-center space-y-3">
            <span className="text-xs font-semibold text-blue-800 uppercase tracking-wider block">Price Per Person</span>
            <div className="text-3xl font-extrabold text-blue-600">₹{tour.adultPrice?.toLocaleString()}</div>
            <p className="text-[11px] text-gray-500">Includes transport, hotel stay & sightseeing</p>
            {schedules.length > 0 && (
              <Button
                variant="primary"
                size="md"
                onClick={() => navigate(`/tours/${tour._id}/book`)}
                className="w-full gap-1.5"
              >
                Select Date & Book Seats <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Itinerary & Inclusions */}
          <div className="lg:col-span-2 space-y-8">
            {/* Day-by-Day Itinerary */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Day-by-Day Tour Itinerary</h3>
              <ItineraryView itinerary={itinerary} />
            </div>

            {/* Inclusions & Exclusions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white p-6 rounded-2xl border border-gray-200">
              <div>
                <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Inclusions
                </h4>
                <ul className="space-y-2 text-xs text-gray-600">
                  {tour.inclusions && tour.inclusions.map((inc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-500 font-bold">✓</span> {inc}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <XCircle className="h-4 w-4 text-rose-600" /> Exclusions
                </h4>
                <ul className="space-y-2 text-xs text-gray-600">
                  {tour.exclusions && tour.exclusions.map((exc, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-rose-400">✕</span> {exc}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column: Upcoming Departure Schedules */}
          <div className="space-y-6">
            <Card title="Upcoming Departures" subtitle="Select schedule to pick bus seats">
              {schedules.length === 0 ? (
                <div className="p-4 text-xs text-gray-500 text-center">
                  No upcoming open departure schedules at the moment.
                </div>
              ) : (
                <div className="space-y-4">
                  {schedules.map((sched) => (
                    <div
                      key={sched._id}
                      className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                            <Calendar className="h-4 w-4 text-blue-600" />
                            {new Date(sched.departureDate).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </div>
                          <span className="text-[11px] text-gray-500 block">Departs at {sched.departureTime}</span>
                        </div>
                        <Badge variant="success">₹{sched.price}</Badge>
                      </div>

                      <div className="text-xs text-gray-600 space-y-1">
                        <div className="flex items-center gap-1.5">
                          <Bus className="h-3.5 w-3.5 text-gray-400" />
                          <span>{sched.vehicle ? sched.vehicle.make + ' ' + sched.vehicle.model : 'AC Luxury Bus'}</span>
                        </div>
                        <div className="text-[11px] text-emerald-700 font-semibold">
                          Available Seats: {sched.seatInventory?.availableSeats} / {sched.seatInventory?.totalSeats}
                        </div>
                      </div>

                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => navigate(`/tours/${tour._id}/book?schedule=${sched._id}`)}
                        className="w-full"
                      >
                        Book Seats Now
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
