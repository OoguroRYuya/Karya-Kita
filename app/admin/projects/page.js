'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Send, Calendar, User, Trash2, Edit } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { formatRupiah, formatDate, getCategoryText, getCategoryColor } from '@/utils/formatters';
import ApplyModal from '@/components/ApplyModal';
import NotificationModal from '@/components/NotificationModal';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [notificationModal, setNotificationModal] = useState({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
  });

  useEffect(() => {
    if (params.id) {
      fetchProject();
    }
  }, [params.id]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/projects/${params.id}`);
      const data = await response.json();
      if (response.ok) {
        setProject(data.project);
      } else {
        showNotification('error', 'Error', data.message || 'Proyek tidak ditemukan');
      }
    } catch (error) {
      console.error('Fetch project error:', error);
      showNotification('error', 'Error', 'Gagal memuat detail proyek');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (type, title, message) => {
    setNotificationModal({ isOpen: true, type, title, message });
  };

  const closeNotification = () => {
    setNotificationModal({ ...notificationModal, isOpen: false });
  };

  const handleApplySuccess = (message) => {
    showNotification('success', 'Berhasil!', message);
    fetchProject(); // Refresh project data
  };

  const handleDeleteProject = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus proyek ini? Tindakan ini tidak dapat dibatalkan.')) {
      return;
    }

    setDeleting(true);
    try {
      const token = Cookies.get('token');
      const response = await fetch(`/api/projects/${params.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        showNotification('success', 'Berhasil!', 'Proyek berhasil dihapus');
        // Redirect to browse page after 2 seconds
        setTimeout(() => {
          router.push('/browse');
        }, 2000);
      } else {
        showNotification('error', 'Gagal', data.message || 'Gagal menghapus proyek');
      }
    } catch (error) {
      console.error('Delete project error:', error);
      showNotification('error', 'Error', 'Terjadi kesalahan saat menghapus proyek');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Proyek tidak ditemukan</h2>
          <Link
            href="/browse"
            className="mt-4 inline-flex items-center text-indigo-600 hover:text-indigo-800"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Kembali ke daftar proyek
          </Link>
        </div>
      </div>
    );
  }

  const categoryColor = getCategoryColor(project.category);
  const canApply = user && user.role === 'pencari';
  const isOwner = user && project.postedBy && (project.postedBy._id === user._id || project.postedBy === user._id);
  const hasApplied = project.applicants?.some(
    (app) => app.applicant?._id === user?._id
  );

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-3xl font-extrabold text-gray-900">{project.title}</h1>
          <div className="flex items-center gap-2">
            {isOwner && (
              <>
                <button
                  onClick={() => router.push(`/projects/${params.id}/edit`)}
                  className="text-blue-600 hover:text-blue-800 text-sm flex items-center px-3 py-2 rounded border border-blue-600 hover:bg-blue-50"
                  title="Edit Proyek"
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </button>
                <button
                  onClick={handleDeleteProject}
                  disabled={deleting}
                  className="text-red-600 hover:text-red-800 text-sm flex items-center px-3 py-2 rounded border border-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Hapus Proyek"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  {deleting ? 'Menghapus...' : 'Hapus'}
                </button>
              </>
            )}
            <Link
              href="/browse"
              className="text-indigo-600 hover:text-indigo-800 text-sm flex items-center px-3 py-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Kembali
            </Link>
          </div>
        </div>

        {/* Owner Badge */}
        {isOwner && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800 font-semibold">
              🎯 Ini adalah proyek Anda. Anda dapat mengedit atau menghapus proyek ini.
            </p>
          </div>
        )}

        {/* Meta Info */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-6">
          <span className={`inline-block bg-${categoryColor}-100 text-${categoryColor}-800 text-xs font-semibold px-2.5 py-0.5 rounded-full`}>
            {getCategoryText(project.category)}
          </span>
          <span className="flex items-center">
            <User className="h-4 w-4 mr-1" />
            Oleh: <span className="font-medium text-gray-800 ml-1">{project.postedByName}</span>
          </span>
          <span className="flex items-center">
            <Calendar className="h-4 w-4 mr-1" />
            Tenggat: <span className="font-medium text-gray-800 ml-1">{formatDate(project.deadline)}</span>
          </span>
        </div>

        {/* Description */}
        <div className="border-t border-gray-200 pt-6">
          <h2 className="text-xl font-bold text-gray-900">Deskripsi Proyek</h2>
          <p className="mt-2 text-gray-600 leading-relaxed whitespace-pre-line">
            {project.description}
          </p>
        </div>

        {/* Skills */}
        <div className="mt-6">
          <h2 className="text-xl font-bold text-gray-900">Keahlian yang Dibutuhkan</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {project.skills && project.skills.length > 0 ? (
              project.skills.map((skill, index) => (
                <span
                  key={index}
                  className="bg-gray-100 text-gray-800 text-sm font-medium px-3 py-1 rounded-full"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-gray-500 text-sm">Tidak ada keahlian spesifik</span>
            )}
          </div>
        </div>

        {/* Budget & Action */}
        <div className="mt-8 bg-gray-50 p-6 rounded-lg md:flex justify-between items-center space-y-4 md:space-y-0">
          <div className="text-center md:text-left">
            <p className="text-sm text-gray-600">Anggaran Proyek</p>
            <p className="text-2xl font-bold text-indigo-600">{formatRupiah(project.budget)}</p>
          </div>
          <div>
            {!user ? (
              <Link
                href="/login"
                className="w-full md:w-auto bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold inline-block text-center"
              >
                Login untuk Melamar
              </Link>
            ) : isOwner ? (
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Ini adalah proyek Anda</p>
                <Link
                  href={`/projects/${params.id}/applicants`}
                  className="w-full md:w-auto bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors inline-block"
                >
                  Lihat Pelamar ({project.applicants?.length || 0})
                </Link>
              </div>
            ) : !canApply ? (
              <button
                disabled
                className="w-full md:w-auto bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold cursor-not-allowed"
                title="Hanya Pencari Karya yang bisa melamar"
              >
                Anda adalah Pemberi Karya
              </button>
            ) : hasApplied ? (
              <button
                disabled
                className="w-full md:w-auto bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold cursor-not-allowed"
              >
                Sudah Melamar
              </button>
            ) : (
              <button
                onClick={() => setApplyModalOpen(true)}
                className="w-full md:w-auto bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center"
              >
                <Send className="mr-2 h-5 w-5" />
                Lamar Proyek Ini
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <ApplyModal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        project={project}
        onSuccess={handleApplySuccess}
      />

      {/* Notification Modal */}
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