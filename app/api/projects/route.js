// ===== app/api/projects/route.js =====
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Project from '@/lib/models/Project';
import User from '@/lib/models/User';
import { getUserFromToken } from '@/lib/auth';

// GET - Fetch all projects (with optional filters)
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const keyword = searchParams.get('keyword');

    let query = {};

    if (category) {
      query.category = category;
    }

    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
      ];
    }

    const projects = await Project.find(query)
      .populate('postedBy', 'name email')
      .populate({
        path: 'applicants',
        select: 'applicant status',
        populate: { path: 'applicant', select: 'name email' }
      })
      .sort({ createdAt: -1 });

    return NextResponse.json({ projects });
  } catch (error) {
    console.error('Get projects error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

// POST - Create new project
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
    if (!user || user.role !== 'pemberi') {
      return NextResponse.json(
        { message: 'Hanya Pemberi Karya yang dapat membuat proyek' },
        { status: 403 }
      );
    }

    const { title, description, category, budget, deadline, skills } = await request.json();

    // Validasi input
    if (!title || !description || !category || !budget || !deadline) {
      return NextResponse.json(
        { message: 'Semua field harus diisi' },
        { status: 400 }
      );
    }

    // Buat project baru
    const newProject = await Project.create({
      title,
      description,
      category,
      budget,
      deadline: new Date(deadline),
      skills: skills || [],
      postedBy: userId,
      postedByName: user.name,
    });

    // Update user's projects array
    await User.findByIdAndUpdate(userId, {
      $push: { projects: newProject._id }
    });

    const populatedProject = await Project.findById(newProject._id)
      .populate('postedBy', 'name email');

    return NextResponse.json(
      {
        message: 'Proyek berhasil dibuat',
        project: populatedProject,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create project error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}