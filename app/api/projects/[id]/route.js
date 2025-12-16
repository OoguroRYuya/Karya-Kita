import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Project from '@/lib/models/Project';
import Application from '@/lib/models/Application';
import User from '@/lib/models/User';
import { getUserFromToken } from '@/lib/auth'; // ADDED THIS IMPORT

export async function GET(request, context) {
  try {
    await connectDB();
    const params = await context.params; // Fixed for Next.js 13+
    const { id } = params;

    const project = await Project.findById(id)
      .populate('postedBy', 'name email')
      .populate({
        path: 'applicants',
        populate: { path: 'applicant', select: 'name email' }
      });

    if (!project) {
      return NextResponse.json(
        { message: 'Proyek tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({ project });
  } catch (error) {
    console.error('Get project error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

export async function PUT(request, context) {
  try {
    await connectDB();
    const params = await context.params; // Fixed for Next.js 13+
    const { id } = params;
    const updates = await request.json();

    // Get token from Authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.split(' ')[1];
    const userId = await getUserFromToken(token);

    if (!userId) {
      return NextResponse.json(
        { message: 'Invalid token' },
        { status: 401 }
      );
    }

    const project = await Project.findById(id);
    if (!project) {
      return NextResponse.json(
        { message: 'Proyek tidak ditemukan' },
        { status: 404 }
      );
    }

    // Check if user is the owner
    if (project.postedBy.toString() !== userId) {
      return NextResponse.json(
        { message: 'Anda tidak memiliki akses untuk mengubah proyek ini' },
        { status: 403 }
      );
    }

    const updatedProject = await Project.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).populate('postedBy', 'name email');

    return NextResponse.json({
      message: 'Proyek berhasil diupdate',
      project: updatedProject,
    });
  } catch (error) {
    console.error('Update project error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
  try {
    await connectDB();
    const params = await context.params; // Fixed for Next.js 13+
    const { id } = params;

    console.log('=== DELETE PROJECT DEBUG ===');
    console.log('Project ID:', id);

    // Get token from Authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ No authorization header');
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.split(' ')[1];
    const userId = await getUserFromToken(token);

    console.log('User ID from token:', userId);

    if (!userId) {
      console.log('❌ Invalid token');
      return NextResponse.json(
        { message: 'Invalid token' },
        { status: 401 }
      );
    }

    const project = await Project.findById(id);
    if (!project) {
      console.log('❌ Project not found');
      return NextResponse.json(
        { message: 'Proyek tidak ditemukan' },
        { status: 404 }
      );
    }

    console.log('Project postedBy:', project.postedBy);
    console.log('Project postedBy (string):', project.postedBy.toString());
    console.log('User ID (string):', userId.toString());
    console.log('Are they equal?', project.postedBy.toString() === userId.toString());

    // Check if user is the owner
    if (project.postedBy.toString() !== userId.toString()) {
      console.log('❌ User is not the owner');
      return NextResponse.json(
        { message: 'Anda tidak memiliki akses untuk menghapus proyek ini' },
        { status: 403 }
      );
    }

    console.log('✅ User is the owner, proceeding with delete...');

    // Delete all applications related to this project
    if (project.applicants && project.applicants.length > 0) {
      console.log('Deleting', project.applicants.length, 'applications');
      await Application.deleteMany({ _id: { $in: project.applicants } });
    }

    // Remove project from user's projects array
    await User.findByIdAndUpdate(userId, {
      $pull: { projects: id }
    });

    // Delete the project
    await Project.findByIdAndDelete(id);

    console.log('✅ Project deleted successfully');

    return NextResponse.json({
      message: 'Proyek berhasil dihapus',
    });
  } catch (error) {
    console.error('Delete project error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}