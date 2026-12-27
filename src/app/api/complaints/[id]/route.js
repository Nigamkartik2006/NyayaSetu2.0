import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import Complaint from "@/models/Complaint";

export async function GET(req, { params }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Please login first" },
        { status: 401 }
      );
    }

    await connectDB();

    const user = await User.findById(session.user.id);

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

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid complaint ID" },
        { status: 400 }
      );
    }

    const query = {
      _id: id,
      institutionId: user.institutionId,
    };

    if (user.role === "STUDENT") {
      query.submittedBy = user._id;
    }

    const complaint = await Complaint.findOne(query)
      .populate("submittedBy", "name email")
      .populate("assignedTo", "name email")
      .lean();

    if (!complaint) {
      return NextResponse.json(
        { success: false, message: "Complaint not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        complaint,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Fetch complaint error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(req, { params }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Please login first" },
        { status: 401 }
      );
    }

    await connectDB();

    const user = await User.findById(session.user.id);

    if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, message: "Access denied" },
        { status: 403 }
      );
    }

    if (!["OFFICIAL", "ADMIN"].includes(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only officials and admins can update complaint status",
        },
        { status: 403 }
      );
    }

    if (!user.institutionId) {
      return NextResponse.json(
        { success: false, message: "Institution not linked" },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid complaint ID" },
        { status: 400 }
      );
    }

    let body;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const { status } = body;

    const allowedStatuses = [
      "SUBMITTED",
      "UNDER_REVIEW",
      "IN_PROGRESS",
      "RESOLVED",
      "REJECTED",
    ];

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid complaint status" },
        { status: 400 }
      );
    }

    const complaint = await Complaint.findOneAndUpdate(
      { _id: id, institutionId: user.institutionId },
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!complaint) {
      return NextResponse.json(
        { success: false, message: "Complaint not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Complaint status updated successfully",
        complaint: {
          id: complaint._id,
          title: complaint.title,
          status: complaint.status,
          updatedAt: complaint.updatedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update complaint status error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}