import React from 'react';
import { User, Armchair, AlertCircle } from 'lucide-react';

export const SeatSelector = ({
  seatMap,
  occupiedSeats = [], // Array of { seatNumber, status }
  selectedSeats = [], // Array of seatNumber strings e.g. ['1A', '1B']
  onSeatToggle,
  maxSelectable = 10,
}) => {
  if (!seatMap || !seatMap.grid) {
    return (
      <div className="p-4 text-xs text-gray-500 text-center">
        No seat map layout available for this vehicle.
      </div>
    );
  }

  const occupiedMap = new Map();
  occupiedSeats.forEach((item) => {
    occupiedMap.set(item.seatNumber, item.status || 'booked');
  });

  const rows = seatMap.totalRows;
  const cols = seatMap.totalCols;

  // Group grid items by row
  const gridByRow = Array.from({ length: rows }, () => []);
  seatMap.grid.forEach((cell) => {
    if (cell.row < rows) {
      gridByRow[cell.row].push(cell);
    }
  });

  const handleSeatClick = (cell) => {
    if (cell.type !== 'seat' || !cell.seatNumber) return;

    const currentStatus = occupiedMap.get(cell.seatNumber);
    if (currentStatus === 'booked' || currentStatus === 'blocked') return;

    const isSelected = selectedSeats.includes(cell.seatNumber);

    if (!isSelected && selectedSeats.length >= maxSelectable) {
      alert(`You can select a maximum of ${maxSelectable} seats.`);
      return;
    }

    onSeatToggle(cell.seatNumber);
  };

  return (
    <div className="bg-gray-50/70 p-6 rounded-2xl border border-gray-200">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 mb-6 text-xs font-medium text-gray-600 border-b border-gray-200 pb-4">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-md bg-white border border-gray-300 shadow-2xs"></div>
          <span>Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-[10px]">
            ✓
          </div>
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-md bg-rose-100 border border-rose-300 text-rose-600 flex items-center justify-center">
            ✕
          </div>
          <span>Booked</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-md bg-gray-200 border border-gray-300 text-gray-400 flex items-center justify-center">
            ∅
          </div>
          <span>Blocked</span>
        </div>
      </div>

      {/* Vehicle Front Indicator */}
      <div className="max-w-md mx-auto mb-4 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-gray-200 text-gray-600 text-[11px] font-semibold tracking-wider uppercase">
          FRONT / DRIVER CABIN
        </div>
      </div>

      {/* Seat Grid Layout */}
      <div className="max-w-md mx-auto bg-white p-4 rounded-2xl shadow-xs border border-gray-200 overflow-x-auto">
        <div className="flex flex-col gap-2 min-w-[260px]">
          {gridByRow.map((rowCells, rIdx) => {
            // Sort cells by col index
            rowCells.sort((a, b) => a.col - b.col);

            return (
              <div key={rIdx} className="flex justify-center items-center gap-2">
                {rowCells.map((cell, cIdx) => {
                  if (cell.type === 'aisle') {
                    return <div key={cIdx} className="w-8 h-8 flex items-center justify-center"></div>;
                  }

                  if (cell.type === 'driver') {
                    return (
                      <div
                        key={cIdx}
                        className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex flex-col items-center justify-center text-[10px] font-bold"
                        title="Driver Cabin"
                      >
                        <User className="h-4 w-4" />
                        <span>Driver</span>
                      </div>
                    );
                  }

                  if (cell.type === 'door') {
                    return (
                      <div
                        key={cIdx}
                        className="w-10 h-8 rounded-md border border-dashed border-gray-300 text-gray-400 flex items-center justify-center text-[9px] uppercase"
                      >
                        Door
                      </div>
                    );
                  }

                  const occStatus = occupiedMap.get(cell.seatNumber);
                  const isSelected = selectedSeats.includes(cell.seatNumber);
                  const isBooked = occStatus === 'booked' || occStatus === 'reserved';
                  const isBlocked = cell.type === 'blocked' || occStatus === 'blocked';

                  let btnStyle = 'bg-white border-gray-300 text-gray-700 hover:border-blue-500 hover:shadow-sm';
                  if (isBooked) {
                    btnStyle = 'bg-rose-100 border-rose-200 text-rose-500 cursor-not-allowed';
                  } else if (isBlocked) {
                    btnStyle = 'bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed';
                  } else if (isSelected) {
                    btnStyle = 'bg-blue-600 border-blue-600 text-white font-bold ring-2 ring-blue-300 shadow-md';
                  }

                  return (
                    <button
                      key={cIdx}
                      type="button"
                      disabled={isBooked || isBlocked}
                      onClick={() => handleSeatClick(cell)}
                      className={`relative w-10 h-10 rounded-xl border flex flex-col items-center justify-center transition-all ${btnStyle}`}
                      title={`${cell.seatNumber} ${cell.isWindow ? '(Window)' : ''}`}
                    >
                      <span className="text-[11px] leading-none font-semibold">{cell.seatNumber}</span>
                      {cell.isWindow && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-sky-400 rounded-full border border-white" title="Window Seat"></span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 text-center text-xs text-gray-500">
        Selected ({selectedSeats.length}):{' '}
        <span className="font-bold text-gray-800">{selectedSeats.join(', ') || 'None'}</span>
      </div>
    </div>
  );
};
