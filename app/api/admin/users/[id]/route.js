import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import Project from '@/lib/models/Project';
import Application from '@/lib/models/Application';
import { isAdmin } from '@/lib/adminAuth';

// GET - Get single user details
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

    const user = await User.findById(id)
      .select('-password')
      .populate('projects')
      .populate({
        path: 'applications',
        populate: { path: 'project', select: 'title' }
      });

    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}

// PATCH - Update single user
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

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    // Prevent modifying admin users
    if (user.role === 'admin') {
      return NextResponse.json(
        { message: 'Cannot modify admin users' },
        { status: 403 }
      );
    }

    // Prevent changing role to admin
    if (updates.role === 'admin') {
      return NextResponse.json(
        { message: 'Cannot promote users to admin' },
        { status: 403 }
      );
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    return NextResponse.json({
      message: 'User updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}

// DELETE - Delete single user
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

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    // Prevent deleting admin users
    if (user.role === 'admin') {
      return NextResponse.json(
        { message: 'Cannot delete admin users' },
        { status: 403 }
      );
    }

    // Delete all projects created by this user
    await Project.deleteMany({ postedBy: id });

    // Delete all applications made by this user
    await Application.deleteMany({ applicant: id });

    // Delete the user
    await User.findByIdAndDelete(id);

    return NextResponse.json({
      message: 'User and related data deleted successfully',
    });
  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}