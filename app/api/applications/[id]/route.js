import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Application from '@/lib/models/Application';
import Project from '@/lib/models/Project';
import { getUserFromToken } from '@/lib/auth';

// GET - Get specific application
export async function GET(request, { params }) {
  try {
    await connectDB();
    const { id } = params;

    const application = await Application.findById(id)
      .populate('project')
      .populate('applicant', 'name email');

    if (!application) {
      return NextResponse.json(
        { message: 'Lamaran tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({ application });
  } catch (error) {
    console.error('Get application error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

// PATCH - Update application status (accept/reject)
export async function PATCH(request, { params }) {
  try {
    await connectDB();
    const { id } = params;
    const { status } = await request.json();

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

    // Validasi status
    if (!['accepted', 'rejected'].includes(status)) {
      return NextResponse.json(
        { message: 'Status tidak valid' },
        { status: 400 }
      );
    }

    const application = await Application.findById(id).populate('project');
    if (!application) {
      return NextResponse.json(
        { message: 'Lamaran tidak ditemukan' },
        { status: 404 }
      );
    }

    // Check if user is the project owner
    if (application.project.postedBy.toString() !== userId) {
      return NextResponse.json(
        { message: 'Anda tidak memiliki akses untuk mengubah status lamaran ini' },
        { status: 403 }
      );
    }

    application.status = status;
    await application.save();

    const updatedApplication = await Application.findById(id)
      .populate('project', 'title')
      .populate('applicant', 'name email');

    return NextResponse.json({
      message: `Lamaran berhasil di${status === 'accepted' ? 'terima' : 'tolak'}`,
      application: updatedApplication,
    });
  } catch (error) {
    console.error('Update application status error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

// DELETE - Delete application
export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const { id } = params;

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

    const application = await Application.findById(id);
    if (!application) {
      return NextResponse.json(
        { message: 'Lamaran tidak ditemukan' },
        { status: 404 }
      );
    }

    // Check if user is the applicant
    if (application.applicant.toString() !== userId) {
      return NextResponse.json(
        { message: 'Anda tidak memiliki akses untuk menghapus lamaran ini' },
        { status: 403 }
      );
    }

    await Application.findByIdAndDelete(id);

    return NextResponse.json({
      message: 'Lamaran berhasil dihapus',
    });
  } catch (error) {
    console.error('Delete application error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}