
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import Complaint from "@/models/Complaint";
import cloudinary from "@/lib/cloudinary";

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

    const { id, evidenceId } = await params;

    if (
      !mongoose.isValidObjectId(id) ||
      !mongoose.isValidObjectId(evidenceId)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid ID" },
        { status: 400 }
      );
    }

    const query = {
      _id: id,
      institutionId: user.institutionId,
    };

    // Students can access evidence only from their own complaints
    if (user.role === "STUDENT") {
      query.submittedBy = user._id;
    }

    const complaint = await Complaint.findOne(query).lean();

    if (!complaint) {
      return NextResponse.json(
        { success: false, message: "Complaint not found" },
        { status: 404 }
      );
    }

    const evidence = complaint.evidence.find(
      (item) => item._id.toString() === evidenceId
    );

    if (!evidence) {
      return NextResponse.json(
        { success: false, message: "Evidence not found" },
        { status: 404 }
      );
    }

    const expiresAt = Math.floor(Date.now() / 1000) + 300;

    const url = cloudinary.url(evidence.publicId, {
      resource_type: evidence.resourceType,
      type: "authenticated",
      sign_url: true,
      secure: true,
      expires_at: expiresAt,
      format: evidence.format || undefined,
    });

    return NextResponse.json(
      {
        success: true,
        url,
        fileName: evidence.fileName,
        fileType: evidence.fileType,
        expiresAt,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Evidence access error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to access evidence" },
      { status: 500 }
    );
  }
}
