'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import NotificationModal from '@/components/NotificationModal';
import Cookies from 'js-cookie';

export default function PostProjectPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    category: 'digital',
    description: '',
    skills: '',
    budget: '',
    deadline: '',
  });
  const [loading, setLoading] = useState(false);
  const [notificationModal, setNotificationModal] = useState({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
  });

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
      } else if (user.role !== 'pemberi') {
        router.push('/dashboard');
      }
    }
  }, [user, authLoading, router]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData({
      ...formData,
      [id]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = Cookies.get('token');

      // Process skills (split by comma)
      const skillsArray = formData.skills
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s);

      const projectData = {
        title: formData.title,
        category: formData.category,
        description: formData.description,
        budget: parseInt(formData.budget),
        deadline: formData.deadline,
        skills: skillsArray.length > 0 ? skillsArray : ['Keahlian Umum'],
      };

      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(projectData),
      });

      const data = await response.json();

      if (response.ok) {
        showNotification('success', 'Proyek Dipublikasikan!', 'Proyek Anda sekarang dapat dilihat oleh para Pencari Karya.');
        setTimeout(() => {
          router.push('/dashboard');
        }, 1500);
      } else {
        showNotification('error', 'Gagal', data.message || 'Terjadi kesalahan saat membuat proyek');
        setLoading(false);
      }
    } catch (error) {
      console.error('Create project error:', error);
      showNotification('error', 'Gagal', 'Terjadi kesalahan saat membuat proyek');
      setLoading(false);
    }
  };

  const showNotification = (type, title, message) => {
    setNotificationModal({ isOpen: true, type, title, message });
  };

  const closeNotification = () => {
    setNotificationModal({ ...notificationModal, isOpen: false });
  };

  if (authLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user || user.role !== 'pemberi') {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center p-8 bg-red-50 rounded-lg">
          <h2 className="text-xl font-bold text-red-800">Akses Ditolak</h2>
          <p className="text-red-700 mt-2">Hanya Pemberi Karya yang dapat membuat proyek.</p>
          <Link
            href="/"
            className="mt-4 inline-block bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Buat Proyek Baru</h1>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-lg shadow-lg">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">
            Judul Proyek *
          </label>
          <input
            type="text"
            id="title"
            required
            value={formData.title}
            onChange={handleChange}
            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 border p-2"
            placeholder="Contoh: Desain Logo untuk Coffee Shop"
          />
          <p className="mt-1 text-xs text-gray-500">
            Buat judul yang jelas dan menarik
          </p>
        </div>

        {/* Category */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700">
            Kategori *
          </label>
          <select
            id="category"
            required
            value={formData.category}
            onChange={handleChange}
            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 bg-white border p-2"
          >
            <option value="digital">Jasa Digital</option>
            <option value="non-digital">Jasa Non-Digital</option>
          </select>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Deskripsi Lengkap *
          </label>
          <textarea
            id="description"
            rows="5"
            required
            value={formData.description}
            onChange={handleChange}
            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 border p-2"
            placeholder="Jelaskan detail proyek, requirement, dan ekspektasi Anda..."
          />
          <p className="mt-1 text-xs text-gray-500">
            Semakin detail deskripsi, semakin mudah menemukan talent yang tepat
          </p>
        </div>

        {/* Skills */}
        <div>
          <label htmlFor="skills" className="block text-sm font-medium text-gray-700">
            Keahlian yang Dibutuhkan
          </label>
          <input
            type="text"
            id="skills"
            value={formData.skills}
            onChange={handleChange}
            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 border p-2"
            placeholder="Desain Grafis, Branding, Adobe Illustrator"
          />
          <p className="mt-1 text-xs text-gray-500">
            Pisahkan dengan koma (,). Contoh: Desain Grafis, Branding, Adobe Illustrator
          </p>
        </div>

        {/* Budget & Deadline */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="budget" className="block text-sm font-medium text-gray-700">
              Anggaran (Rp) *
            </label>
            <input
              type="number"
              id="budget"
              required
              min="0"
              value={formData.budget}
              onChange={handleChange}
              className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 border p-2"
              placeholder="1500000"
            />
          </div>
          <div>
            <label htmlFor="deadline" className="block text-sm font-medium text-gray-700">
              Tenggat Waktu *
            </label>
            <input
              type="date"
              id="deadline"
              required
              min={new Date().toISOString().split('T')[0]}
              value={formData.deadline}
              onChange={handleChange}
              className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 border p-2"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="text-right pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Memproses...' : 'Publikasikan Proyek'}
          </button>
        </div>
      </form>

      <NotificationModal
        isOpen={notificationModal.isOpen}
        onClose={closeNotification}
        type={notificationModal.type}
        title={notificationModal.title}
        message={notificationModal.message}
      />
    </div>
  );
}