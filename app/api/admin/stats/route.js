import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import Project from '@/lib/models/Project';
import Application from '@/lib/models/Application';
import { isAdmin } from '@/lib/adminAuth';

export async function GET(request) {
  try {
    await connectDB();

    // Check admin authorization
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.split(' ')[1];
    const adminCheck = await isAdmin(token);

    if (!adminCheck) {
      return NextResponse.json(
        { message: 'Access denied. Admin only.' },
        { status: 403 }
      );
    }

    // Get statistics
    const [
      totalUsers,
      totalPencari,
      totalPemberi,
      totalProjects,
      totalApplications,
      pendingApplications,
      acceptedApplications,
      rejectedApplications,
      openProjects,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'pencari' }),
      User.countDocuments({ role: 'pemberi' }),
      Project.countDocuments(),
      Application.countDocuments(),
      Application.countDocuments({ status: 'pending' }),
      Application.countDocuments({ status: 'accepted' }),
      Application.countDocuments({ status: 'rejected' }),
      Project.countDocuments({ status: 'open' }),
    ]);

    // Get recent users
    const recentUsers = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(5);

    // Get recent projects
    const recentProjects = await Project.find()
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // Get recent applications
    const recentApplications = await Application.find()
      .populate('applicant', 'name email')
      .populate('project', 'title')
      .sort({ createdAt: -1 })
      .limit(5);

    return NextResponse.json({
      stats: {
        users: {
          total: totalUsers,
          pencari: totalPencari,
          pemberi: totalPemberi,
        },
        projects: {
          total: totalProjects,
          open: openProjects,
        },
        applications: {
          total: totalApplications,
          pending: pendingApplications,
          accepted: acceptedApplications,
          rejected: rejectedApplications,
        },
      },
      recentUsers,
      recentProjects,
      recentApplications,
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    return NextResponse.json(
      { message: 'Server error' },
      { status: 500 }
    );
  }
}