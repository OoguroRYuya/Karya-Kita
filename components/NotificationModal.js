'use client';

import { CheckCircle, AlertTriangle, X } from 'lucide-react';

export default function NotificationModal({ isOpen, onClose, type, title, message }) {
  if (!isOpen) return null;

  const Icon = type === 'success' ? CheckCircle : AlertTriangle;
  const bgColor = type === 'success' ? 'bg-green-100' : 'bg-red-100';
  const iconColor = type === 'success' ? 'text-green-600' : 'text-red-600';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-100 p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm m-4 text-center animate-in fade-in zoom-in duration-300">
        <div className={`mx-auto flex items-center justify-center h-16 w-16 rounded-full ${bgColor}`}>
          <Icon className={`h-8 w-8 ${iconColor}`} />
        </div>
        <h3 className="text-lg leading-6 font-medium text-gray-900 mt-4">{title}</h3>
        <div className="mt-2">
          <p className="text-sm text-gray-500">{message}</p>
        </div>
        <div className="mt-5">
          <button
            type="button"
            onClick={onClose}
            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}