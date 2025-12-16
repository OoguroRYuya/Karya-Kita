'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { formatRupiah, formatDate, getStatusColor, getStatusText } from '@/utils/formatters';
import ApplicantsModal from '@/components/ApplicantsModal';
import NotificationModal from '@/components/NotificationModal';
import Cookies from 'js-cookie';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [applications, setApplications] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [applicantsModalOpen, setApplicantsModalOpen] = useState(false);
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
      } else {
        fetchDashboardData();
      }
    }
  }, [user, authLoading, router]);

  const fetchDashboardData = async () => {
    try {
      const token = Cookies.get('token');

      if (user.role === 'pencari') {
        // Fetch applications for talent
        const response = await fetch('/api/applications', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const data = await response.json();
        setApplications(data.applications || []);
      } else {
        // Fetch projects for client
        const response = await fetch('/api/projects', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const data = await response.json();
        const userProjects = data.projects.filter(
          (p) => p.postedBy._id === user._id
        );
        setProjects(userProjects);
      }
    } catch (error) {
      console.error('Fetch dashboard data error:', error);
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

  const handleViewApplicants = async (projectId) => {
    try {
      const response = await fetch(`/api/projects/${projectId}`);
      const data = await response.json();
      if (response.ok) {
        setSelectedProject(data.project);
        setApplicantsModalOpen(true);
      }
    } catch (error) {
      console.error('Fetch project error:', error);
    }
  };

  const handleStatusUpdate = (message) => {
    showNotification('success', 'Berhasil', message);
    fetchDashboardData(); // Refresh dashboard data
  };

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">
          Dasbor {user.role === 'pencari' ? 'Pencari Karya' : 'Pemberi Karya'}
        </h1>
      </div>

      {/* Summary Stats */}
      {user.role === 'pencari' ? (
        <div className="mt-4">
          <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="px-4 py-5 bg-white shadow rounded-lg overflow-hidden sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Total Lamaran</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">
                {applications.length}
              </dd>
            </div>
            <div className="px-4 py-5 bg-white shadow rounded-lg overflow-hidden sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Lamaran Diterima</dt>
              <dd className="mt-1 text-3xl font-semibold text-green-600">
                {applications.filter((a) => a.status === 'accepted').length}
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className="mt-4">
          <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="px-4 py-5 bg-white shadow rounded-lg overflow-hidden sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Proyek Aktif</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">{projects.length}</dd>
            </div>
            <div className="px-4 py-5 bg-white shadow rounded-lg overflow-hidden sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Total Pelamar</dt>
              <dd className="mt-1 text-3xl font-semibold text-indigo-600">
                {projects.reduce((acc, p) => acc + (p.applicants?.length || 0), 0)}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {/* Content */}
      <div className="mt-8">
        {user.role === 'pencari' ? (
          // Talent Dashboard - Applications
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="bg-white px-4 py-5 border-b border-gray-200 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Lamaran Terkirim</h3>
            </div>
            <ul className="divide-y divide-gray-200">
              {applications.length > 0 ? (
                applications.map((app) => {
                  const statusColor = getStatusColor(app.status);
                  return (
                    <li key={app._id} className="p-4 sm:p-6 hover:bg-gray-50">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div>
                          <Link
                            href={`/project/${app.project._id}`}
                            className="text-indigo-600 font-semibold truncate hover:text-indigo-800"
                          >
                            {app.project.title}
                          </Link>
                          <p className="text-sm text-gray-500 mt-1">
                            Budget: {formatRupiah(app.project.budget)} • Deadline:{' '}
                            {formatDate(app.project.deadline)}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            Status:{' '}
                            <span className={`font-medium text-${statusColor}-600 capitalize`}>
                              {getStatusText(app.status)}
                            </span>
                          </p>
                        </div>
                        <Link
                          href={`/project/${app.project._id}`}
                          className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                        >
                          Lihat Proyek
                        </Link>
                      </div>
                    </li>
                  );
                })
              ) : (
                <li className="p-6 text-center text-gray-500">
                  Anda belum melamar proyek apapun.{' '}
                  <Link href="/browse" className="text-indigo-600 hover:text-indigo-800">
                    Cari proyek sekarang
                  </Link>
                </li>
              )}
            </ul>
          </div>
        ) : (
          // Client Dashboard - Projects
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="bg-white px-4 py-5 border-b border-gray-200 sm:px-6 flex justify-between items-center">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Proyek Anda</h3>
              <Link
                href="/post-project"
                className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
              >
                Buat Proyek Baru
              </Link>
            </div>
            <ul className="divide-y divide-gray-200">
              {projects.length > 0 ? (
                projects.map((project) => (
                  <li key={project._id} className="p-4 sm:p-6 hover:bg-gray-50">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <div>
                        <Link
                          href={`/project/${project._id}`}
                          className="font-semibold truncate text-gray-900 hover:text-indigo-600"
                        >
                          {project.title}
                        </Link>
                        <p className="text-sm text-gray-500 mt-1">
                          {project.applicants?.length || 0} Pelamar • Budget:{' '}
                          {formatRupiah(project.budget)}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Status:{' '}
                          <span className="font-medium text-green-600 capitalize">
                            {getStatusText(project.status)}
                          </span>
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewApplicants(project._id)}
                          className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                        >
                          Lihat Pelamar
                        </button>
                        <Link
                          href={`/project/${project._id}`}
                          className="text-sm font-medium text-gray-600 hover:text-gray-900"
                        >
                          Detail
                        </Link>
                      </div>
                    </div>
                  </li>
                ))
              ) : (
                <li className="p-6 text-center text-gray-500">
                  Anda belum memposting proyek apapun.{' '}
                  <Link href="/post-project" className="text-indigo-600 hover:text-indigo-800">
                    Buat proyek baru
                  </Link>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      {/* Applicants Modal */}
      <ApplicantsModal
        isOpen={applicantsModalOpen}
        onClose={() => setApplicantsModalOpen(false)}
        project={selectedProject}
        onStatusUpdate={handleStatusUpdate}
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