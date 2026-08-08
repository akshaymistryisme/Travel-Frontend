import React, { useState } from 'react';
import { Button } from '../common/Button';
import { Input, Select } from '../common/Input';
import { Plus, Trash2, Clock, MapPin, Coffee, Hotel, Bus, MoveUp, MoveDown } from 'lucide-react';

export const ItineraryBuilder = ({ days = [], onChange }) => {
  const [itineraryDays, setItineraryDays] = useState(
    days.length > 0
      ? days
      : [
          {
            dayNumber: 1,
            dayTitle: 'Day 1: Arrival & Sightseeing',
            items: [
              {
                startTime: '08:00 AM',
                title: 'Pickup & Boarding',
                activityType: 'pickup',
                location: 'Starting Point',
                notes: 'Please arrive 15 minutes before departure.',
              },
            ],
          },
        ]
  );

  const updateParent = (updated) => {
    setItineraryDays(updated);
    if (onChange) onChange(updated);
  };

  const handleAddDay = () => {
    const nextDayNum = itineraryDays.length + 1;
    const newDay = {
      dayNumber: nextDayNum,
      dayTitle: `Day ${nextDayNum}: Sightseeing & Exploration`,
      items: [
        {
          startTime: '09:00 AM',
          title: 'Morning Sightseeing',
          activityType: 'sightseeing',
          location: 'City Center',
        },
      ],
    };
    updateParent([...itineraryDays, newDay]);
  };

  const handleRemoveDay = (index) => {
    const updated = itineraryDays
      .filter((_, i) => i !== index)
      .map((d, idx) => ({ ...d, dayNumber: idx + 1 }));
    updateParent(updated);
  };

  const handleDayTitleChange = (index, title) => {
    const updated = itineraryDays.map((d, i) => (i === index ? { ...d, dayTitle: title } : d));
    updateParent(updated);
  };

  const handleAddItem = (dayIndex) => {
    const updated = itineraryDays.map((d, i) => {
      if (i === dayIndex) {
        return {
          ...d,
          items: [
            ...d.items,
            { startTime: '12:00 PM', title: 'Lunch & Relax', activityType: 'meal', location: 'Local Restaurant' },
          ],
        };
      }
      return d;
    });
    updateParent(updated);
  };

  const handleRemoveItem = (dayIndex, itemIndex) => {
    const updated = itineraryDays.map((d, i) => {
      if (i === dayIndex) {
        return { ...d, items: d.items.filter((_, j) => j !== itemIndex) };
      }
      return d;
    });
    updateParent(updated);
  };

  const handleItemChange = (dayIndex, itemIndex, field, value) => {
    const updated = itineraryDays.map((d, i) => {
      if (i === dayIndex) {
        const newItems = d.items.map((item, j) => (j === itemIndex ? { ...item, [field]: value } : item));
        return { ...d, items: newItems };
      }
      return d;
    });
    updateParent(updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-semibold text-gray-900">Day-by-Day Itinerary Builder</h4>
          <p className="text-xs text-gray-500">Plan full schedule, locations, hotels, and meals for this tour</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleAddDay} className="gap-1">
          <Plus className="h-4 w-4" /> Add Day
        </Button>
      </div>

      <div className="space-y-6">
        {itineraryDays.map((day, dIdx) => (
          <div key={dIdx} className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100 gap-3">
              <div className="flex items-center gap-3 flex-1">
                <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-100">
                  D{day.dayNumber}
                </span>
                <input
                  type="text"
                  value={day.dayTitle}
                  onChange={(e) => handleDayTitleChange(dIdx, e.target.value)}
                  className="font-semibold text-sm text-gray-900 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none flex-1 py-1"
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemoveDay(dIdx)}
                className="text-gray-400 hover:text-rose-600 transition-colors p-1"
                title="Remove Day"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {/* Activities */}
            <div className="space-y-3 pl-4 border-l-2 border-blue-100">
              {day.items.map((item, iIdx) => (
                <div key={iIdx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-gray-50/70 p-3 rounded-lg border border-gray-200/60">
                  <div className="sm:col-span-3">
                    <Input
                      placeholder="Time (e.g. 09:00 AM)"
                      value={item.startTime || ''}
                      onChange={(e) => handleItemChange(dIdx, iIdx, 'startTime', e.target.value)}
                      icon={Clock}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Select
                      value={item.activityType || 'sightseeing'}
                      onChange={(e) => handleItemChange(dIdx, iIdx, 'activityType', e.target.value)}
                    >
                      <option value="pickup">Pickup / Boarding</option>
                      <option value="sightseeing">Sightseeing</option>
                      <option value="hotel">Hotel Check-in / Stay</option>
                      <option value="meal">Breakfast / Lunch / Dinner</option>
                      <option value="transfer">Road / Air Transfer</option>
                      <option value="activity">Boating / Activity</option>
                      <option value="other">Other Event</option>
                    </Select>
                  </div>
                  <div className="sm:col-span-3">
                    <Input
                      placeholder="Activity Title"
                      value={item.title || ''}
                      onChange={(e) => handleItemChange(dIdx, iIdx, 'title', e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Input
                      placeholder="Location"
                      value={item.location || ''}
                      onChange={(e) => handleItemChange(dIdx, iIdx, 'location', e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(dIdx, iIdx)}
                      className="text-gray-400 hover:text-rose-600 transition-colors p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleAddItem(dIdx)}
                className="text-xs text-blue-600 gap-1 mt-2"
              >
                <Plus className="h-3.5 w-3.5" /> Add Activity
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
