import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Project from '@/lib/models/Project';
import Application from '@/lib/models/Application';
import { isAdmin } from '@/lib/adminAuth';

// PATCH - Update project status or details
export async function PATCH(request, context) {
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

    // Next.js 13+ uses await params
    const params = await context.params;
    const { id } = params;

    const updates = await request.json();

    const project = await Project.findById(id);
    if (!project) {
      return NextResponse.json({ message: 'Project not found' }, { status: 404 });
    }

    // Update the project
    const updatedProject = await Project.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).populate('postedBy', 'name email');

    return NextResponse.json({
      message: 'Project updated successfully',
      project: updatedProject,
    });
  } catch (error) {
    console.error('Update project error:', error);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}

// DELETE - Delete project and all related applications
export async function DELETE(request, context) {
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

    // Next.js 13+ uses await params
    const params = await context.params;
    const { id } = params;

    const project = await Project.findById(id);
    if (!project) {
      return NextResponse.json({ message: 'Project not found' }, { status: 404 });
    }

    // Delete all applications related to this project
    // Note: Project.applicants contains Application IDs
    if (project.applicants && project.applicants.length > 0) {
      await Application.deleteMany({ _id: { $in: project.applicants } });
    }

    // Delete the project
    await Project.findByIdAndDelete(id);

    return NextResponse.json({
      message: 'Project and related applications deleted successfully',
    });
  } catch (error) {
    console.error('Delete project error:', error);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}

// GET - Get single project details
export async function GET(request, context) {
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

    // Next.js 13+ uses await params
    const params = await context.params;
    const { id } = params;

    const project = await Project.findById(id)
      .populate('postedBy', 'name email')
      .populate({
        path: 'applicants',
        populate: { path: 'applicant', select: 'name email' }
      });

    if (!project) {
      return NextResponse.json({ message: 'Project not found' }, { status: 404 });
    }

    // Transform applicants to applications for frontend compatibility
    const projectObj = project.toObject();
    projectObj.applications = projectObj.applicants;

    return NextResponse.json({ project: projectObj });
  } catch (error) {
    console.error('Get project error:', error);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}