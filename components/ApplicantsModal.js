'use client';

import { X } from 'lucide-react';
import { getStatusColor, getStatusText } from '@/utils/formatters';
import Cookies from 'js-cookie';

export default function ApplicantsModal({ isOpen, onClose, project, onStatusUpdate }) {
  if (!isOpen || !project) return null;

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const token = Cookies.get('token');
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        onStatusUpdate(`Lamaran berhasil di${newStatus === 'accepted' ? 'terima' : 'tolak'}`);
        onClose();
      } else {
        const data = await response.json();
        alert(data.message || 'Gagal mengubah status');
      }
    } catch (error) {
      console.error('Update status error:', error);
      alert('Terjadi kesalahan saat mengubah status');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-100 p-4 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl m-4 animate-in fade-in zoom-in duration-300">
        <div className="p-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl leading-6 font-bold text-gray-900">
              Pelamar untuk: {project.title}
            </h3>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-gray-200 transition-colors"
            >
              <X className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="border-t border-gray-200">
          <ul className="divide-y divide-gray-200">
            {project.applicants && project.applicants.length > 0 ? (
              project.applicants.map((application) => {
                const statusColor = getStatusColor(application.status);
                return (
                  <li key={application._id} className="py-4 px-6">
                    <div className="flex items-center justify-between space-x-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {application.applicant?.name}
                        </p>
                        <p className="text-sm text-gray-500 truncate">
                          {application.applicant?.email}
                        </p>
                      </div>
                      <div className="flex items-center space-x-3">
                        {application.status === 'pending' ? (
                          <>
                            <button
                              onClick={() => handleStatusChange(application._id, 'rejected')}
                              className="text-sm font-medium text-red-600 hover:text-red-800"
                            >
                              Tolak
                            </button>
                            <button
                              onClick={() => handleStatusChange(application._id, 'accepted')}
                              className="text-sm font-medium text-white bg-green-600 hover:bg-green-700 px-3 py-1 rounded-md"
                            >
                              Terima
                            </button>
                          </>
                        ) : (
                          <span className={`text-sm font-semibold text-${statusColor}-600 capitalize`}>
                            {getStatusText(application.status)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 bg-gray-50 p-3 rounded-md">
                      <p className="text-sm text-gray-600">{application.proposal}</p>
                      {application.portfolio && (
                        <a
                          href={application.portfolio}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-indigo-600 hover:text-indigo-800 mt-2 inline-block"
                        >
                          Lihat Portfolio →
                        </a>
                      )}
                    </div>
                  </li>
                );
              })
            ) : (
              <li className="p-6 text-center text-gray-500">Belum ada pelamar.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}