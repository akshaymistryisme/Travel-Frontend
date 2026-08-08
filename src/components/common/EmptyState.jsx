import React from 'react';
import { Inbox } from 'lucide-react';

export const EmptyState = ({ title = 'No data available', description = 'There are no items to display.', action }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
      <div className="rounded-full bg-blue-50 p-3 text-blue-600 mb-3">
        <Inbox className="h-6 w-6" />
      </div>
      <h4 className="text-sm font-semibold text-gray-900 mb-1">{title}</h4>
      <p className="text-xs text-gray-500 max-w-sm mb-4">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
};
