
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import Complaint from "@/models/Complaint";

export async function GET() {
  try {
    // 1. Check authentication
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login first",
        },
        { status: 401 }
      );
    }

    await connectDB();

    // 2. Find the logged-in student
    const currentUser = await User.findById(session.user.id);

    if (!currentUser || !currentUser.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found or inactive",
        },
        { status: 403 }
      );
    }

    // 3. Check student role
    if (currentUser.role !== "STUDENT") {
      return NextResponse.json(
        {
          success: false,
          message: "Only students can access their complaints",
        },
        { status: 403 }
      );
    }

    // 4. Check institution
    if (!currentUser.institutionId) {
      return NextResponse.json(
        {
          success: false,
          message: "Institution not assigned",
        },
        { status: 400 }
      );
    }

    // 5. Fetch only complaints submitted by this student
    const complaints = await Complaint.find({
      submittedBy: currentUser._id,
      institutionId: currentUser.institutionId,
    })
      .select(
        "title description category status priority createdAt updatedAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    // 6. Send response
    return NextResponse.json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    console.error("MY_COMPLAINTS_ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
