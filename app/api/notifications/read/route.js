import { NextResponse } from "next/server";
import connectDB from '@/lib/mongodb';
import Notification from '@/lib/models/Notification';
import { getUserFromToken } from '@/lib/auth';


export async function PUT(req) {
  await connectDB();
  const user = await getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await Notification.updateMany({ user: user._id, isRead: false }, { isRead: true });
  return NextResponse.json({ message: 'All notifications marked as read' });
}
