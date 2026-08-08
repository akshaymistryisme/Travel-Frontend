import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { Search, MapPin, Calendar, Clock, ArrowRight, ShieldCheck, Bus, Sparkles } from 'lucide-react';

export const Home = () => {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchTours();
  }, []);

  const fetchTours = async () => {
    try {
      const res = await api.get('/tours?status=active');
      if (res.success) {
        setTours(res.tours);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTours = tours.filter(
    (t) =>
      t.tourName.toLowerCase().includes(search.toLowerCase()) ||
      t.startingPoint.toLowerCase().includes(search.toLowerCase()) ||
      (t.destinationName && t.destinationName.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gray-50/70">
      <PublicNavbar />

      {/* Hero Section */}
      <div className="bg-gradient-to-b from-blue-900 to-indigo-900 text-white py-14 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-4 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 text-xs font-semibold border border-blue-400/30">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Direct Tour & Vehicle Operations
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Book Special Indian Tours & Luxury Buses
          </h1>
          <p className="text-sm sm:text-base text-blue-100 max-w-2xl mx-auto">
            Starting from Vadodara, Gujarat to Udaipur, Nathdwara, Statue of Unity, Kerala & Goa. Guaranteed seat allocation & instant E-Ticket.
          </p>

          {/* Search Box */}
          <div className="max-w-xl mx-auto mt-6 bg-white p-2 rounded-2xl shadow-xl flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 pl-3">
              <Search className="h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search tour, destination or starting city (e.g. Vadodara)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm text-gray-900 focus:outline-none"
              />
            </div>
            <Button variant="primary" size="md">
              Search Tours
            </Button>
          </div>

          <div className="pt-2">
            <Link to="/vehicles/book">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition-all backdrop-blur-xs">
                <Bus className="h-4 w-4 text-blue-300" /> Rent a Private Vehicle / 56-Seater Volvo Bus Charter →
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Featured Tours Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Featured Tour Packages</h2>
            <p className="text-xs text-gray-500">Fixed departures with seat map booking</p>
          </div>
        </div>

        {loading ? (
          <LoadingState message="Fetching active tour packages..." />
        ) : filteredTours.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <p className="text-sm text-gray-500">No tours match your search query.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTours.map((tour) => (
              <div
                key={tour._id}
                className="bg-white rounded-2xl border border-gray-200 shadow-xs hover:shadow-lg transition-all flex flex-col overflow-hidden group"
              >
                {/* Image Header */}
                <div className="relative h-48 bg-gray-100 overflow-hidden">
                  <img
                    src={
                      tour.images && tour.images[0]
                        ? tour.images[0]
                        : 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=800&q=80'
                    }
                    alt={tour.tourName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant="primary" className="bg-white/90 backdrop-blur-xs shadow-2xs font-semibold">
                      {tour.tourCode}
                    </Badge>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-blue-600 text-white font-bold text-sm px-3 py-1 rounded-lg shadow-md">
                    ₹{tour.adultPrice?.toLocaleString()} / adult
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                      <MapPin className="h-3.5 w-3.5 text-rose-500" />
                      <span>Starts from: <strong className="text-gray-800">{tour.startingPoint}</strong></span>
                    </div>
                    <h3 className="font-bold text-base text-gray-900 group-hover:text-blue-600 transition-colors">
                      {tour.tourName}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{tour.shortDescription}</p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <Clock className="h-4 w-4 text-blue-500" />
                      <span>
                        {tour.durationDays} Days / {tour.durationNights} Nights
                      </span>
                    </div>
                    <Link to={`/tours/${tour._id}`}>
                      <Button variant="primary" size="sm" className="gap-1">
                        View & Book <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
