// ===== app/api/applications/route.js =====
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Application from '@/lib/models/Application';
import Project from '@/lib/models/Project';
import User from '@/lib/models/User';
import { getUserFromToken } from '@/lib/auth';

// POST - Submit application
export async function POST(request) {
  try {
    await connectDB();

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

    const user = await User.findById(userId);
    if (!user || user.role !== 'pencari') {
      return NextResponse.json(
        { message: 'Hanya Pencari Karya yang dapat melamar proyek' },
        { status: 403 }
      );
    }

    const { projectId, proposal, portfolio } = await request.json();

    // Validasi input
    if (!projectId || !proposal) {
      return NextResponse.json(
        { message: 'Project ID dan proposal harus diisi' },
        { status: 400 }
      );
    }

    // Cek apakah project exists
    const project = await Project.findById(projectId);
    if (!project) {
      return NextResponse.json(
        { message: 'Proyek tidak ditemukan' },
        { status: 404 }
      );
    }

    // Cek apakah user sudah melamar sebelumnya
    const existingApplication = await Application.findOne({
      project: projectId,
      applicant: userId,
    });

    if (existingApplication) {
      return NextResponse.json(
        { message: 'Anda sudah melamar proyek ini' },
        { status: 400 }
      );
    }

    // Buat application baru
    const newApplication = await Application.create({
      project: projectId,
      applicant: userId,
      proposal,
      portfolio: portfolio || '',
    });

    // Update project's applicants array
    await Project.findByIdAndUpdate(projectId, {
      $push: { applicants: newApplication._id }
    });

    // Update user's applications array
    await User.findByIdAndUpdate(userId, {
      $push: { applications: newApplication._id }
    });

    const populatedApplication = await Application.findById(newApplication._id)
      .populate('project', 'title category budget deadline')
      .populate('applicant', 'name email');

    return NextResponse.json(
      {
        message: 'Lamaran berhasil dikirim',
        application: populatedApplication,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Submit application error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

// GET - Get all applications (for current user)
export async function GET(request) {
  try {
    await connectDB();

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

    const applications = await Application.find({ applicant: userId })
      .populate('project', 'title category budget deadline postedByName')
      .sort({ createdAt: -1 });

    return NextResponse.json({ applications });
  } catch (error) {
    console.error('Get applications error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}