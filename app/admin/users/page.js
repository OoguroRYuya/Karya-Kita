"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function AdminUsersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filterRole, setFilterRole] = useState('all');

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.push("/");
      return;
    }
    if (!loading && user && user.role === "admin") {
      fetchUsers();
    }
  }, [user, loading, filterRole]);

  async function fetchUsers() {
    setIsLoading(true);
    setError(null);
    
    try {
      const token = Cookies.get('token');
      
      if (!token) {
        setError('No authentication token found');
        return;
      }

      const url = filterRole !== 'all' 
        ? `/api/admin/users?role=${filterRole}`
        : '/api/admin/users';

      const res = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('Response status:', res.status);
      const data = await res.json();
      console.log('Response data:', data);
      console.log('Users in response:', data.users);
      console.log('Number of users:', data.users?.length);

      if (res.ok) {
        setUsers(data.users || []);
        if (data.users?.length === 0) {
          console.warn('API returned OK but no users found');
        }
      } else {
        console.error('API error:', data);
        setError(data.message || 'Failed to fetch users');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Network error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function viewUserDetails(id) {
    try {
      const token = Cookies.get('token');
      const res = await fetch(`/api/admin/users/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        const data = await res.json();
        setSelectedUser(data.user);
        setShowModal(true);
      } else {
        const data = await res.json();
        alert("Failed to fetch user details: " + (data.message || 'Unknown error'));
      }
    } catch (err) {
      alert("Network error: " + err.message);
    }
  }

  async function toggleUserStatus(id, currentStatus) {
    try {
      const token = Cookies.get('token');
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      
      if (res.ok) {
        fetchUsers();
        if (showModal) {
          viewUserDetails(id);
        }
      } else {
        const data = await res.json();
        alert("Failed to update status: " + (data.message || 'Unknown error'));
      }
    } catch (err) {
      alert("Network error: " + err.message);
    }
  }

  async function deleteUser(id) {
    if (!confirm("Delete this user? This will also delete all their projects and applications!")) return;
    
    try {
      const token = Cookies.get('token');
      
      console.log('Deleting user:', id);
      
      const res = await fetch(`/api/admin/users/${id}`, { 
        method: "DELETE",
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('Delete response status:', res.status);
      const data = await res.json();
      console.log('Delete response data:', data);
      
      if (res.ok) {
        alert('User deleted successfully!');
        setShowModal(false);
        fetchUsers();
      } else {
        alert("Failed to delete user: " + (data.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert("Network error: " + err.message);
    }
  }

  if (loading || isLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">Manage Users</h1>
          <div className="flex gap-2">
            <button 
              onClick={fetchUsers}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Refresh
            </button>
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700 mr-2">Filter by Role:</label>
          <select 
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-4 py-2 border rounded-lg"
          >
            <option value="all">All Roles</option>
            <option value="pencari">Pencari Karya</option>
            <option value="pemberi">Pemberi Karya</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="overflow-x-auto bg-white shadow rounded">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Role</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Projects</th>
              <th className="p-3 text-left">Applications</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id} className="border-t hover:bg-gray-50">
                <td className="p-3 font-semibold">{u.name}</td>
                <td className="p-3 text-gray-600">{u.email}</td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-sm font-semibold ${
                    u.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                    u.role === 'pemberi' ? 'bg-blue-100 text-blue-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-sm ${
                    u.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="p-3 text-center">{u.projectsCount || 0}</td>
                <td className="p-3 text-center">{u.applicationsCount || 0}</td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => viewUserDetails(u._id)} 
                      className="px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                    >
                      View
                    </button>
                    {u.role !== 'admin' && (
                      <>
                        <button 
                          onClick={() => toggleUserStatus(u._id, u.isActive)}
                          className={`px-2 py-1 text-white rounded text-sm ${
                            u.isActive ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-green-600 hover:bg-green-700'
                          }`}
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button 
                          onClick={() => deleteUser(u._id)} 
                          className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && !error && (
              <tr>
                <td colSpan="7" className="p-4 text-center text-gray-500">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Debug Info */}
      <div className="mt-4 p-4 bg-gray-100 rounded text-sm">
        <strong>Debug:</strong> Found {users.length} users
      </div>

      {/* User Details Modal */}
      {showModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-900">User Details</h2>
                <button 
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Name</label>
                    <p className="text-lg text-gray-900">{selectedUser.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Email</label>
                    <p className="text-gray-900">{selectedUser.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Role</label>
                    <p className="text-gray-900 capitalize">{selectedUser.role}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Status</label>
                    <p className="text-gray-900">{selectedUser.isActive ? 'Active' : 'Inactive'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Joined</label>
                    <p className="text-gray-900">
                      {new Date(selectedUser.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* User's Projects */}
                {selectedUser.projects && selectedUser.projects.length > 0 && (
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Projects ({selectedUser.projects.length})</label>
                    <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                      {selectedUser.projects.map((project) => (
                        <div key={project._id} className="p-3 bg-gray-50 rounded border">
                          <p className="font-semibold">{project.title}</p>
                          <p className="text-sm text-gray-600 line-clamp-2">{project.description}</p>
                          <p className="text-sm mt-1">
                            <span className="text-gray-500">Status:</span>{' '}
                            <span className={`px-2 py-1 rounded text-xs ${
                              project.status === 'approved' ? 'bg-green-100 text-green-800' :
                              project.status === 'rejected' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {project.status}
                            </span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* User's Applications */}
                {selectedUser.applications && selectedUser.applications.length > 0 && (
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Applications ({selectedUser.applications.length})</label>
                    <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                      {selectedUser.applications.map((app) => (
                        <div key={app._id} className="p-3 bg-gray-50 rounded border">
                          <p className="font-semibold">{app.project?.title || 'Unknown Project'}</p>
                          <p className="text-sm text-gray-600 line-clamp-1">{app.coverLetter}</p>
                          <p className="text-sm mt-1">
                            <span className="text-gray-500">Status:</span>{' '}
                            <span className={`px-2 py-1 rounded text-xs ${
                              app.status === 'accepted' ? 'bg-green-100 text-green-800' :
                              app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {app.status}
                            </span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-4 border-t">
                  <button 
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                  >
                    Close
                  </button>
                  {selectedUser.role !== 'admin' && (
                    <>
                      <button 
                        onClick={() => toggleUserStatus(selectedUser._id, selectedUser.isActive)}
                        className={`px-4 py-2 text-white rounded ${
                          selectedUser.isActive ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-green-600 hover:bg-green-700'
                        }`}
                      >
                        {selectedUser.isActive ? 'Deactivate User' : 'Activate User'}
                      </button>
                      <button 
                        onClick={() => deleteUser(selectedUser._id)}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                      >
                        Delete User
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}