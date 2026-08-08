import React from 'react';
import { Clock, MapPin, Coffee, Hotel, Bus, Calendar, CheckCircle2 } from 'lucide-react';

export const ItineraryView = ({ itinerary = [] }) => {
  if (!itinerary || itinerary.length === 0) {
    return <div className="text-xs text-gray-500 py-4">No detailed itinerary available for this tour.</div>;
  }

  const getActivityIcon = (type) => {
    switch (type) {
      case 'pickup':
      case 'transfer':
        return <Bus className="h-4 w-4 text-blue-600" />;
      case 'hotel':
        return <Hotel className="h-4 w-4 text-purple-600" />;
      case 'meal':
        return <Coffee className="h-4 w-4 text-amber-600" />;
      default:
        return <MapPin className="h-4 w-4 text-emerald-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {itinerary.map((day, idx) => (
        <div key={idx} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
            <span className="w-9 h-9 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
              D{day.dayNumber}
            </span>
            <h4 className="font-semibold text-gray-900 text-sm sm:text-base">{day.dayTitle}</h4>
          </div>

          <div className="relative pl-6 border-l-2 border-blue-100 space-y-4">
            {day.items &&
              day.items.map((item, itemIdx) => (
                <div key={itemIdx} className="relative group">
                  <div className="absolute -left-[31px] top-1 w-5 h-5 rounded-full bg-white border-2 border-blue-500 flex items-center justify-center shadow-2xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div>
                  </div>

                  <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/80">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        {getActivityIcon(item.activityType)}
                        <span className="font-semibold text-xs text-gray-900">{item.title}</span>
                      </div>
                      {item.startTime && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-500 bg-white px-2 py-0.5 rounded-md border border-gray-200">
                          <Clock className="h-3 w-3 text-gray-400" />
                          {item.startTime}
                        </span>
                      )}
                    </div>

                    {item.location && (
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3 text-rose-400" />
                        <span>{item.location}</span>
                      </p>
                    )}

                    {item.notes && <p className="text-xs text-gray-600 mt-2 border-t border-gray-200/50 pt-1.5">{item.notes}</p>}
                  </div>
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
};
