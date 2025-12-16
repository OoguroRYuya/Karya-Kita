"use client";

import { useState } from "react";
import Cookies from "js-cookie";

export default function CheckDatabasePage() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function checkDatabase() {
    setLoading(true);
    try {
      const token = Cookies.get('token');
      
      // Check projects
      const projectsRes = await fetch('/api/admin/projects', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const projectsData = await projectsRes.json();

      // Check users
      const usersRes = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const usersData = await usersRes.json();

      // Check stats
      const statsRes = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const statsData = await statsRes.json();

      setResult({
        projects: {
          status: projectsRes.status,
          count: projectsData.projects?.length || 0,
          data: projectsData.projects?.slice(0, 2), // First 2 projects
          raw: projectsData
        },
        users: {
          status: usersRes.status,
          count: usersData.users?.length || 0,
          data: usersData.users?.slice(0, 2), // First 2 users
          raw: usersData
        },
        stats: {
          status: statsRes.status,
          data: statsData
        }
      });
    } catch (err) {
      setResult({ error: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold mb-6">🔍 Database Check</h1>
          
          <button
            onClick={checkDatabase}
            disabled={loading}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 font-semibold mb-6"
          >
            {loading ? 'Checking...' : 'Check Database'}
          </button>

          {result && (
            <div className="space-y-6">
              {result.error ? (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  <strong>Error:</strong> {result.error}
                </div>
              ) : (
                <>
                  {/* Projects Section */}
                  <div className="border rounded-lg p-4">
                    <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                      📁 Projects
                      <span className={`px-3 py-1 rounded text-sm ${
                        result.projects.status === 200 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        Status: {result.projects.status}
                      </span>
                    </h2>
                    <p className="text-lg mb-3">
                      <strong>Count:</strong> {result.projects.count} projects found
                    </p>
                    
                    {result.projects.count > 0 ? (
                      <div className="space-y-2">
                        <p className="font-semibold">Sample Projects:</p>
                        {result.projects.data?.map((p, idx) => (
                          <div key={idx} className="bg-gray-50 p-3 rounded border">
                            <p><strong>Title:</strong> {p.title}</p>
                            <p><strong>Posted By:</strong> {p.postedByName || 'N/A'}</p>
                            <p><strong>Status:</strong> {p.status}</p>
                            <p><strong>ID:</strong> {p._id}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-yellow-50 border border-yellow-200 p-3 rounded">
                        ⚠️ No projects found in database!
                      </div>
                    )}

                    <details className="mt-4">
                      <summary className="cursor-pointer font-semibold hover:text-purple-600">
                        View Raw Response
                      </summary>
                      <pre className="mt-2 bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-xs">
                        {JSON.stringify(result.projects.raw, null, 2)}
                      </pre>
                    </details>
                  </div>

                  {/* Users Section */}
                  <div className="border rounded-lg p-4">
                    <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                      👥 Users
                      <span className={`px-3 py-1 rounded text-sm ${
                        result.users.status === 200 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        Status: {result.users.status}
                      </span>
                    </h2>
                    <p className="text-lg mb-3">
                      <strong>Count:</strong> {result.users.count} users found
                    </p>
                    
                    {result.users.count > 0 ? (
                      <div className="space-y-2">
                        <p className="font-semibold">Sample Users:</p>
                        {result.users.data?.map((u, idx) => (
                          <div key={idx} className="bg-gray-50 p-3 rounded border">
                            <p><strong>Name:</strong> {u.name}</p>
                            <p><strong>Email:</strong> {u.email}</p>
                            <p><strong>Role:</strong> {u.role}</p>
                            <p><strong>Projects:</strong> {u.projectsCount || 0}</p>
                            <p><strong>Applications:</strong> {u.applicationsCount || 0}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-yellow-50 border border-yellow-200 p-3 rounded">
                        ⚠️ No users found in database!
                      </div>
                    )}

                    <details className="mt-4">
                      <summary className="cursor-pointer font-semibold hover:text-purple-600">
                        View Raw Response
                      </summary>
                      <pre className="mt-2 bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-xs">
                        {JSON.stringify(result.users.raw, null, 2)}
                      </pre>
                    </details>
                  </div>

                  {/* Stats Section */}
                  <div className="border rounded-lg p-4">
                    <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                      📊 Stats API
                      <span className={`px-3 py-1 rounded text-sm ${
                        result.stats.status === 200 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        Status: {result.stats.status}
                      </span>
                    </h2>
                    
                    <details>
                      <summary className="cursor-pointer font-semibold hover:text-purple-600">
                        View Stats Response
                      </summary>
                      <pre className="mt-2 bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-xs">
                        {JSON.stringify(result.stats.data, null, 2)}
                      </pre>
                    </details>
                  </div>

                  {/* Diagnosis */}
                  <div className="border-2 border-blue-200 rounded-lg p-4 bg-blue-50">
                    <h2 className="text-xl font-bold mb-3">🔬 Diagnosis</h2>
                    <ul className="space-y-2">
                      {result.projects.status !== 200 && (
                        <li className="text-red-600">❌ Projects API is failing (status {result.projects.status})</li>
                      )}
                      {result.users.status !== 200 && (
                        <li className="text-red-600">❌ Users API is failing (status {result.users.status})</li>
                      )}
                      {result.projects.status === 200 && result.projects.count === 0 && (
                        <li className="text-yellow-600">⚠️ Projects API works but database is empty</li>
                      )}
                      {result.users.status === 200 && result.users.count === 0 && (
                        <li className="text-yellow-600">⚠️ Users API works but database is empty</li>
                      )}
                      {result.projects.status === 200 && result.projects.count > 0 && (
                        <li className="text-green-600">✅ Projects API working and has data</li>
                      )}
                      {result.users.status === 200 && result.users.count > 0 && (
                        <li className="text-green-600">✅ Users API working and has data</li>
                      )}
                    </ul>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}