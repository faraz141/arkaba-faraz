import { NextResponse } from "next/server";
import { connect } from "@/lib/mongodb/mongoose";
import Event from "@/lib/models/event";

export async function PUT(request, { params }) {
  try {
    await connect();
    const { id } = params;
    const body = await request.json();
    
    const { title, description, backgroundImage, date, location, isBannerEvent, isActive } = body;
    
    const updatedEvent = await Event.findByIdAndUpdate(
      id,
      {
        title,
        description,
        backgroundImage,
        date: new Date(date),
        location,
        isBannerEvent,
        isActive,
        updatedAt: new Date(),
      },
      { new: true }
    );

    if (!updatedEvent) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Event updated successfully", event: updatedEvent });
  } catch (error) {
    console.error("Error updating event:", error);
    return NextResponse.json({ error: "Failed to update event" }, { status: 500 });
  }
} 