import { NextResponse } from "next/server";
import { connect } from "@/lib/mongodb/mongoose";
import Event from "@/lib/models/event";

export async function POST(request) {
  try {
    await connect();
    const body = await request.json();
    
    const { title, description, backgroundImage, date, location, isBannerEvent } = body;
    
    const event = await Event.create({
      title,
      description,
      backgroundImage,
      date: new Date(date),
      location,
      isBannerEvent: isBannerEvent || false,
    });

    return NextResponse.json({ message: "Event created successfully", event }, { status: 201 });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 });
  }
} 