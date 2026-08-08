import React, { useState } from 'react';
import { Button } from '../common/Button';
import { Input, Select } from '../common/Input';
import { Plus, Trash2, Check, Layout } from 'lucide-react';

export const SeatMapDesigner = ({ initialData, onSave, onCancel }) => {
  const [name, setName] = useState(initialData?.name || 'Custom Vehicle Seat Layout');
  const [rows, setRows] = useState(initialData?.totalRows || 6);
  const [cols, setCols] = useState(initialData?.totalCols || 4);
  const [grid, setGrid] = useState(initialData?.grid || []);

  const generateGrid = (rCount, cCount) => {
    const newGrid = [];
    let seatNumberCounter = 1;

    for (let r = 0; r < rCount; r++) {
      for (let c = 0; c < cCount; c++) {
        if (r === 0 && c === 0) {
          newGrid.push({ row: r, col: c, seatNumber: 'DRV', type: 'driver' });
        } else if (c === 1) {
          newGrid.push({ row: r, col: c, seatNumber: '', type: 'aisle' });
        } else {
          const isWin = c === 0 || c === cCount - 1;
          newGrid.push({
            row: r,
            col: c,
            seatNumber: `S${seatNumberCounter++}`,
            type: 'seat',
            isWindow: isWin,
          });
        }
      }
    }
    setGrid(newGrid);
  };

  const handleCellTypeToggle = (r, c) => {
    const types = ['seat', 'aisle', 'driver', 'blocked', 'door'];
    setGrid((prev) =>
      prev.map((cell) => {
        if (cell.row === r && cell.col === c) {
          const nextTypeIdx = (types.indexOf(cell.type) + 1) % types.length;
          const nextType = types[nextTypeIdx];
          return {
            ...cell,
            type: nextType,
            seatNumber: nextType === 'seat' ? cell.seatNumber || `S${r * cols + c}` : '',
          };
        }
        return cell;
      })
    );
  };

  const handleCellSeatNumberChange = (r, c, val) => {
    setGrid((prev) =>
      prev.map((cell) => (cell.row === r && cell.col === c ? { ...cell, seatNumber: val } : cell))
    );
  };

  const handleCellWindowToggle = (r, c) => {
    setGrid((prev) =>
      prev.map((cell) => (cell.row === r && cell.col === c ? { ...cell, isWindow: !cell.isWindow } : cell))
    );
  };

  const countTotalSeats = () => {
    return grid.filter((c) => c.type === 'seat' && c.seatNumber).length;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      name,
      totalRows: rows,
      totalCols: cols,
      totalSeats: countTotalSeats(),
      grid,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-2xl border border-gray-200">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Seat Map Layout Designer</h3>
          <p className="text-xs text-gray-500">Design custom seating arrangements for buses, tempos, and cars</p>
        </div>
        <div className="text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
          Total Configured Seats: <span className="font-bold">{countTotalSeats()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input label="Layout Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input
          label="Total Rows"
          type="number"
          min="1"
          max="20"
          value={rows}
          onChange={(e) => setRows(Number(e.target.value))}
        />
        <Input
          label="Total Columns"
          type="number"
          min="2"
          max="8"
          value={cols}
          onChange={(e) => setCols(Number(e.target.value))}
        />
      </div>

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => generateGrid(rows, cols)}
          className="gap-1.5"
        >
          <Layout className="h-4 w-4" /> Reset Grid Layout
        </Button>
      </div>

      {/* Grid Canvas */}
      {grid.length > 0 && (
        <div className="overflow-x-auto p-4 bg-gray-50 rounded-xl border border-gray-200">
          <p className="text-xs text-gray-500 mb-3 text-center">
            Click on any cell to cycle type (Seat ➔ Aisle ➔ Driver ➔ Blocked ➔ Door). Right-click or double-click to toggle Window seat.
          </p>

          <div className="flex flex-col gap-2 items-center">
            {Array.from({ length: rows }).map((_, r) => (
              <div key={r} className="flex gap-2">
                {Array.from({ length: cols }).map((_, c) => {
                  const cell = grid.find((item) => item.row === r && item.col === c) || {
                    row: r,
                    col: c,
                    type: 'seat',
                    seatNumber: `${r + 1}${c + 1}`,
                  };

                  let bgClass = 'bg-white text-gray-800 border-gray-300';
                  if (cell.type === 'aisle') bgClass = 'bg-transparent border-dashed border-gray-200 text-gray-300';
                  if (cell.type === 'driver') bgClass = 'bg-amber-100 border-amber-300 text-amber-800 font-bold';
                  if (cell.type === 'blocked') bgClass = 'bg-gray-200 border-gray-300 text-gray-400';
                  if (cell.type === 'door') bgClass = 'bg-emerald-50 border-emerald-300 text-emerald-700';

                  return (
                    <div
                      key={c}
                      className={`relative w-12 h-12 rounded-lg border flex flex-col items-center justify-center p-1 cursor-pointer transition-all ${bgClass}`}
                      onClick={() => handleCellTypeToggle(r, c)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        handleCellWindowToggle(r, c);
                      }}
                    >
                      {cell.type === 'seat' && (
                        <input
                          type="text"
                          value={cell.seatNumber || ''}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleCellSeatNumberChange(r, c, e.target.value)}
                          className="w-full text-center text-xs font-bold border-none bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-400 rounded"
                        />
                      )}
                      {cell.type !== 'seat' && (
                        <span className="text-[10px] uppercase font-bold">{cell.type}</span>
                      )}
                      {cell.isWindow && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-sky-500 rounded-full border border-white" title="Window"></span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary">
          Save Seat Layout
        </Button>
      </div>
    </form>
  );
};
