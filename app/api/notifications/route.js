import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Notification from '@/lib/models/Notification';
import { getUserFromToken } from '@/lib/auth';

export async function GET(req) {
  await connectDB();
  const user = await getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const notifs = await Notification.find({ user: user._id }).sort({ createdAt: -1 });
  return NextResponse.json({ notifications: notifs });
}
