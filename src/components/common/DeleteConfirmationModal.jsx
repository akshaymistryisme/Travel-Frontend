import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Trash2, AlertTriangle } from 'lucide-react';

export const DeleteConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Delete Item?',
  itemName = '',
  description = 'This action cannot be undone. Are you sure you want to permanently remove this record?',
  loading = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Confirm Deletion" maxWidth="max-w-md">
      <div className="text-center space-y-4">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center">
          <Trash2 className="h-6 w-6" />
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-bold text-gray-900">{title}</h3>
          {itemName && (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50/80 px-3 py-1 rounded-lg inline-block font-mono border border-rose-100/60 max-w-full truncate">
              {itemName}
            </p>
          )}
          <p className="text-xs text-gray-500 max-w-xs mx-auto pt-1">{description}</p>
        </div>

        <div className="flex gap-3 pt-3 border-t border-gray-100">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading} className="w-1/2">
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={loading}
            onClick={onConfirm}
            className="w-1/2 gap-1.5"
          >
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
};
