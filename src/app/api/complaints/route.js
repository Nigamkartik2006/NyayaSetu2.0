
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import Institution from "@/models/Institution";
import Complaint from "@/models/Complaint";
import { complaintSchema } from "@/lib/validations/complaints.schema";

export async function POST(req) {
  try {
    // Check authentication
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Please login first" },
        { status: 401 }
      );
    }

    await connectDB();

    // Fetch trusted user details from database
    const user = await User.findById(session.user.id);

    if (!user || !user.isActive || user.role !== "STUDENT") {
      return NextResponse.json(
        { success: false, message: "Student access required" },
        { status: 403 }
      );
    }

    // Check institution association
    if (!user.institutionId) {
      return NextResponse.json(
        {
          success: false,
          message: "Your account is not linked to an institution",
        },
        { status: 403 }
      );
    }

    const institution = await Institution.findOne({
      _id: user.institutionId,
      status: "ACTIVE",
    });

    if (!institution) {
      return NextResponse.json(
        {
          success: false,
          message: "Your institution is not active",
        },
        { status: 403 }
      );
    }

    // Validate complaint data
    const body = await req.json();
    const result = complaintSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Create complaint using trusted server-side information
    const complaint = await Complaint.create({
      ...result.data,
      submittedBy: user._id,
      institutionId: user.institutionId,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Complaint submitted successfully",
        complaint: {
          id: complaint._id,
          title: complaint.title,
          category: complaint.category,
          status: complaint.status,
          createdAt: complaint.createdAt,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Complaint submission error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}

export async function GET(){
  try{
  const session = await auth();

  if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Please login first" },
        { status: 401 }
      );
    }

    await connectDB();
    const user=await User.findById(session.user.id);

     if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, message: "Access denied" },
        { status: 403 }
      );
    }
     if (!["STUDENT", "OFFICIAL", "ADMIN"].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: "Invalid role" },
        { status: 403 }
      );
    }
     if (!user.institutionId) {
      return NextResponse.json(
        { success: false, message: "Institution not linked" },
        { status: 403 }
      );
    }
     const complaints = await Complaint.find({
      institutionId: user.institutionId,
    })
      .sort({ createdAt: -1 })
      .lean();
      const formattedComplaints = complaints.map((complaint) => {
      if (user.role === "STUDENT") {
        return {
          id: complaint._id,
          title: complaint.title,
          description: complaint.description,
          category: complaint.category,
          status: complaint.status,
          priority: complaint.priority,
          displayId: `Complaint #${complaint._id
            .toString()
            .slice(-6)
            .toUpperCase()}`,
          createdAt: complaint.createdAt,
        };
      }

      return {
        id: complaint._id,
        title: complaint.title,
        description: complaint.description,
        category: complaint.category,
        status: complaint.status,
        priority: complaint.priority,
        submittedBy: complaint.submittedBy,
        assignedTo: complaint.assignedTo,
        evidence: complaint.evidence,
        createdAt: complaint.createdAt,
      };
    });

    return NextResponse.json(
      {
        success: true,
        count: formattedComplaints.length,
        complaints: formattedComplaints,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Fetch complaints error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}