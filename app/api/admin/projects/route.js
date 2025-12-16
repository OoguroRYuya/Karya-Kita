import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Project from '@/lib/models/Project';
import { isAdmin } from '@/lib/adminAuth';

// GET - Get all projects for admin
export async function GET(request) {
  try {
    await connectDB();

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const adminCheck = await isAdmin(token);

    if (!adminCheck) {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    let query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    console.log('Admin projects query:', query);

    // Admin sees ALL projects regardless of status or owner
    const projects = await Project.find(query)
      .populate('postedBy', 'name email role')
      .populate({
        path: 'applicants',
        populate: {
          path: 'applicant',
          select: 'name email'
        }
      })
      .sort({ createdAt: -1 });

    console.log('Found projects count:', projects.length);

    // Add postedByName to each project
    const projectsWithName = projects.map(project => {
      const projectObj = project.toObject();
      return {
        ...projectObj,
        postedByName: project.postedBy?.name || project.postedByName || 'Unknown',
        applicationsCount: project.applicants?.length || 0
      };
    });

    console.log('Returning projects:', projectsWithName.length);

    return NextResponse.json({ 
      projects: projectsWithName,
      total: projectsWithName.length,
      success: true
    });
  } catch (error) {
    console.error('Get projects error:', error);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}

// POST - Create new project (if admin wants to create projects)
export async function POST(request) {
  try {
    await connectDB();

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const adminCheck = await isAdmin(token);

    if (!adminCheck) {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, category, budget, deadline, requirements, postedBy } = body;

    const newProject = new Project({
      title,
      description,
      category,
      budget,
      deadline,
      requirements,
      postedBy,
      status: 'approved', // Admin-created projects are auto-approved
    });

    await newProject.save();

    return NextResponse.json({
      message: 'Project created successfully',
      project: newProject,
    }, { status: 201 });
  } catch (error) {
    console.error('Create project error:', error);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}