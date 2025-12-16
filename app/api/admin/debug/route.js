import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import Project from '@/lib/models/Project';
import Application from '@/lib/models/Application';
import { getUserFromToken } from '@/lib/auth';
import { isAdmin } from '@/lib/adminAuth';

// DEBUG route - check what's happening with admin access
export async function GET(request) {
  try {
    await connectDB();

    const authHeader = request.headers.get('authorization');
    
    const debug = {
      hasAuthHeader: !!authHeader,
      authHeaderValue: authHeader ? 'Present' : 'Missing',
      timestamp: new Date().toISOString(),
    };

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ 
        debug,
        error: 'No authorization header or invalid format',
        message: 'Expected: Authorization: Bearer <token>'
      }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    debug.hasToken = !!token;

    try {
      // Use your existing auth functions
      const userId = await getUserFromToken(token);
      debug.userId = userId;
      debug.isAdminCheck = await isAdmin(token);

      if (!userId) {
        return NextResponse.json({
          debug,
          error: 'getUserFromToken returned null - token invalid or expired'
        }, { status: 401 });
      }

      // Fetch the actual user
      const user = await User.findById(userId).select('-password');
      debug.userInDB = user ? {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      } : null;

      // Check database counts
      const totalUsers = await User.countDocuments();
      const totalProjects = await Project.countDocuments();
      const totalApplications = await Application.countDocuments();
      
      // Get sample data
      const sampleProjects = await Project.find().limit(3).select('title postedBy status');
      const sampleUsers = await User.find().limit(3).select('name email role');

      debug.databaseCounts = {
        users: totalUsers,
        projects: totalProjects,
        applications: totalApplications,
      };
      
      debug.sampleData = {
        projects: sampleProjects,
        users: sampleUsers,
      };

      // Check if user is admin
      debug.isAdmin = user?.role === 'admin';
      debug.canAccessAdminRoutes = user?.role === 'admin' && user?.isActive;
      
      // Test admin routes accessibility
      debug.adminRoutesTest = {
        canAccessStats: await isAdmin(token),
        canAccessProjects: user?.role === 'admin',
        canAccessUsers: user?.role === 'admin',
      };

      return NextResponse.json({
        debug,
        message: 'Debug information retrieved successfully',
        recommendation: !debug.canAccessAdminRoutes 
          ? 'User is not an active admin - check role and isActive status'
          : 'User should have admin access'
      });

    } catch (authError) {
      debug.authError = authError.message;
      return NextResponse.json({
        debug,
        error: 'Authentication error',
        details: authError.message
      }, { status: 401 });
    }

  } catch (error) {
    console.error('Debug route error:', error);
    return NextResponse.json({ 
      error: 'Server error',
      message: error.message 
    }, { status: 500 });
  }
}