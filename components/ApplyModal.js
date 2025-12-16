'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import Cookies from 'js-cookie';

export default function ApplyModal({ isOpen, onClose, project, onSuccess }) {
  const [proposal, setProposal] = useState('');
  const [portfolio, setPortfolio] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = Cookies.get('token');
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          projectId: project._id,
          proposal,
          portfolio,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        onSuccess('Lamaran berhasil dikirim!');
        setProposal('');
        setPortfolio('');
        onClose();
      } else {
        alert(data.message || 'Gagal mengirim lamaran');
      }
    } catch (error) {
      console.error('Submit application error:', error);
      alert('Terjadi kesalahan saat mengirim lamaran');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !project) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-100 p-4 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg m-4 animate-in fade-in zoom-in duration-300">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl leading-6 font-bold text-gray-900">Ajukan Lamaran</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-200 transition-colors"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>
        <p className="text-sm text-gray-600 mb-6">Untuk proyek: {project.title}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="proposal" className="block text-sm font-medium text-gray-700">
              Proposal Singkat *
            </label>
            <textarea
              id="proposal"
              rows="4"
              required
              value={proposal}
              onChange={(e) => setProposal(e.target.value)}
              className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 border p-2"
              placeholder="Jelaskan mengapa Anda adalah kandidat yang tepat untuk proyek ini..."
            />
            <p className="mt-2 text-xs text-gray-500">
              Jelaskan mengapa Anda adalah kandidat yang tepat untuk proyek ini.
            </p>
          </div>

          <div>
            <label htmlFor="portfolio" className="block text-sm font-medium text-gray-700">
              Link Portofolio (Opsional)
            </label>
            <input
              type="url"
              id="portfolio"
              value={portfolio}
              onChange={(e) => setPortfolio(e.target.value)}
              className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 border p-2"
              placeholder="https://portfolio.com"
            />
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Mengirim...' : 'Kirim Lamaran'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}