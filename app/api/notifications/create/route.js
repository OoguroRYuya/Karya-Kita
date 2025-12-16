import { NextResponse } from "next/server";
import connectDB from '@/lib/mongodb';
import Notification from '@lib/models/Notification';

export async function POST(req) {
  await connectDB();
  const body = await req.json();

  const newNotif = await Notification.create(body);
  return NextResponse.json(newNotif, { status: 201 });
}
