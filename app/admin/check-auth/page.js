"use client";

import { useState } from "react";
import Cookies from "js-cookie";
import { useAuth } from "@/context/AuthContext";

export default function CheckAuthPage() {
  const { user } = useAuth();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function checkAuth() {
    setLoading(true);
    try {
      const token = Cookies.get('token');
      
      const checks = {
        token: {
          exists: !!token,
          value: token ? `${token.substring(0, 20)}...` : 'No token',
        },
        authContext: {
          user: user ? {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          } : 'No user in context',
        },
        apiTests: {}
      };

      // Test debug endpoint
      if (token) {
        try {
          const debugRes = await fetch('/api/admin/debug', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const debugData = await debugRes.json();
          checks.apiTests.debug = {
            status: debugRes.status,
            data: debugData
          };
        } catch (err) {
          checks.apiTests.debug = {
            error: err.message
          };
        }

        // Test stats endpoint
        try {
          const statsRes = await fetch('/api/admin/stats', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const statsData = await statsRes.json();
          checks.apiTests.stats = {
            status: statsRes.status,
            data: statsData
          };
        } catch (err) {
          checks.apiTests.stats = {
            error: err.message
          };
        }

        // Test projects endpoint
        try {
          const projectsRes = await fetch('/api/admin/projects', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const projectsData = await projectsRes.json();
          checks.apiTests.projects = {
            status: projectsRes.status,
            data: projectsData
          };
        } catch (err) {
          checks.apiTests.projects = {
            error: err.message
          };
        }

        // Test users endpoint
        try {
          const usersRes = await fetch('/api/admin/users', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const usersData = await usersRes.json();
          checks.apiTests.users = {
            status: usersRes.status,
            data: usersData
          };
        } catch (err) {
          checks.apiTests.users = {
            error: err.message
          };
        }
      }

      setResult(checks);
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
          <h1 className="text-3xl font-bold mb-6">🔐 Authentication Diagnostic</h1>
          
          <button
            onClick={checkAuth}
            disabled={loading}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 font-semibold mb-6"
          >
            {loading ? 'Checking...' : 'Run Authentication Check'}
          </button>

          {result && (
            <div className="space-y-6">
              {result.error ? (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  <strong>Error:</strong> {result.error}
                </div>
              ) : (
                <>
                  {/* Token Check */}
                  <div className="border rounded-lg p-4">
                    <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                      🎫 Token Check
                      {result.token.exists ? (
                        <span className="px-3 py-1 rounded text-sm bg-green-100 text-green-800">✓ Token Found</span>
                      ) : (
                        <span className="px-3 py-1 rounded text-sm bg-red-100 text-red-800">✗ No Token</span>
                      )}
                    </h2>
                    <p className="text-sm font-mono bg-gray-100 p-2 rounded">{result.token.value}</p>
                  </div>

                  {/* Auth Context Check */}
                  <div className="border rounded-lg p-4">
                    <h2 className="text-xl font-bold mb-3">👤 Auth Context (from useAuth)</h2>
                    {result.authContext.user !== 'No user in context' ? (
                      <div className="space-y-2">
                        <p><strong>ID:</strong> {result.authContext.user.id}</p>
                        <p><strong>Name:</strong> {result.authContext.user.name}</p>
                        <p><strong>Email:</strong> {result.authContext.user.email}</p>
                        <p><strong>Role:</strong> <span className={`px-2 py-1 rounded ${
                          result.authContext.user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100'
                        }`}>{result.authContext.user.role}</span></p>
                        {result.authContext.user.role !== 'admin' && (
                          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mt-2">
                            <strong>❌ PROBLEM FOUND:</strong> Your role is "{result.authContext.user.role}" but should be "admin"
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-red-600">{result.authContext.user}</p>
                    )}
                  </div>

                  {/* API Tests */}
                  <div className="border rounded-lg p-4">
                    <h2 className="text-xl font-bold mb-4">🧪 API Endpoint Tests</h2>
                    
                    {Object.entries(result.apiTests).map(([name, test]) => (
                      <div key={name} className="mb-4 p-3 bg-gray-50 rounded border">
                        <h3 className="font-bold mb-2 flex items-center gap-2">
                          {name.toUpperCase()}
                          {test.status && (
                            <span className={`px-2 py-1 rounded text-xs ${
                              test.status === 200 ? 'bg-green-100 text-green-800' :
                              test.status === 401 ? 'bg-yellow-100 text-yellow-800' :
                              test.status === 403 ? 'bg-red-100 text-red-800' :
                              'bg-gray-100'
                            }`}>
                              {test.status === 200 ? '✓ OK' :
                               test.status === 401 ? '⚠ Unauthorized' :
                               test.status === 403 ? '✗ Forbidden' :
                               `Status ${test.status}`}
                            </span>
                          )}
                        </h3>
                        
                        {test.status === 403 && (
                          <div className="bg-red-50 border border-red-200 p-2 rounded mb-2 text-sm">
                            <strong>403 Forbidden:</strong> Admin authentication failed. Check:
                            <ul className="list-disc ml-5 mt-1">
                              <li>User role is exactly "admin" in database</li>
                              <li>Token is valid and not expired</li>
                              <li>getUserFromToken function is working</li>
                            </ul>
                          </div>
                        )}

                        {test.error ? (
                          <p className="text-red-600 text-sm">Error: {test.error}</p>
                        ) : (
                          <details>
                            <summary className="cursor-pointer text-sm text-blue-600 hover:text-blue-800">
                              View Response
                            </summary>
                            <pre className="mt-2 bg-gray-900 text-green-400 p-3 rounded overflow-x-auto text-xs">
                              {JSON.stringify(test.data, null, 2)}
                            </pre>
                          </details>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Diagnosis Summary */}
                  <div className="border-2 border-blue-200 rounded-lg p-4 bg-blue-50">
                    <h2 className="text-xl font-bold mb-3">🔬 Diagnosis Summary</h2>
                    <ul className="space-y-2">
                      {!result.token.exists && (
                        <li className="text-red-600 font-semibold">❌ CRITICAL: No authentication token found</li>
                      )}
                      {result.authContext.user === 'No user in context' && (
                        <li className="text-red-600 font-semibold">❌ CRITICAL: Not logged in (no user in context)</li>
                      )}
                      {result.authContext.user !== 'No user in context' && result.authContext.user.role !== 'admin' && (
                        <li className="text-red-600 font-semibold">❌ CRITICAL: User role is "{result.authContext.user.role}" not "admin"</li>
                      )}
                      {Object.values(result.apiTests).some(t => t.status === 403) && (
                        <li className="text-red-600 font-semibold">❌ 403 Forbidden: isAdmin() check is failing</li>
                      )}
                      {Object.values(result.apiTests).some(t => t.status === 401) && (
                        <li className="text-yellow-600 font-semibold">⚠️ 401 Unauthorized: Token validation failing</li>
                      )}
                      {Object.values(result.apiTests).every(t => t.status === 200) && (
                        <li className="text-green-600 font-semibold">✅ All API endpoints working correctly!</li>
                      )}
                    </ul>
                  </div>

                  {/* Fix Instructions */}
                  {(result.authContext.user !== 'No user in context' && result.authContext.user.role !== 'admin') && (
                    <div className="border-2 border-orange-300 rounded-lg p-4 bg-orange-50">
                      <h2 className="text-xl font-bold mb-3">🔧 How to Fix</h2>
                      <p className="mb-3">Your user role needs to be changed to "admin" in the database.</p>
                      
                      <div className="bg-gray-900 text-green-400 p-4 rounded font-mono text-sm">
                        <p className="mb-2">// MongoDB command to fix this:</p>
                        <p>db.users.updateOne(</p>
                        <p className="ml-4">{`{ email: "${result.authContext.user.email}" },`}</p>
                        <p className="ml-4">{`{ $set: { role: "admin" } }`}</p>
                        <p>)</p>
                      </div>

                      <p className="mt-3 text-sm text-gray-700">
                        After updating the database, logout and login again.
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}