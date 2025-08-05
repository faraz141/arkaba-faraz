import { connect } from '@/lib/mongodb/mongoose';
import { Member } from '@/lib/models/member.model';
import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';

export async function GET(req) {
  await connect();

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page')) || 1;
  const limit = parseInt(searchParams.get('limit')) || 10;
  const skip = (page - 1) * limit;

  const members = await Member.find()
    .sort({ createdAt: -1 }) // Newest first
    .skip(skip)
    .limit(limit)
    .select('-password');    // Hide password

  const total = await Member.countDocuments();

  return NextResponse.json({
    members,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(req) {
  await connect();
  const data = await req.json();

  if (data.password) {
    const salt = await bcrypt.genSalt(10);
    data.password = await bcrypt.hash(data.password, salt);
  }

  const newMember = new Member(data);
  await newMember.save();

  const memberObj = newMember.toObject();
  delete memberObj.password;

  return NextResponse.json({ success: true, member: memberObj });
}
