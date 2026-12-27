
import { NextResponse } from "next/server";
import { fileTypeFromBuffer } from "file-type";

import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import Institution from "@/models/Institution";
import Complaint from "@/models/Complaint";
import { complaintSchema } from "@/lib/validations/complaints.schema";
import cloudinary from "@/lib/cloudinary";

const MAX_FILES = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const allowedFiles = {
  "image/jpeg": {
    fileType: "IMAGE",
    resourceType: "image",
  },
  "image/png": {
    fileType: "IMAGE",
    resourceType: "image",
  },
  "image/webp": {
    fileType: "IMAGE",
    resourceType: "image",
  },
  "video/mp4": {
    fileType: "VIDEO",
    resourceType: "video",
  },
  "application/pdf": {
    fileType: "DOCUMENT",
    resourceType: "raw",
  },
};

// Upload file to Cloudinary
function uploadToCloudinary(buffer, resourceType) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "nyaysetu/evidence",
        resource_type: resourceType,
        type: "authenticated",
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    stream.end(buffer);
  });
}

// Delete uploaded files if complaint creation fails
async function deleteUploadedAssets(assets) {
  for (const asset of assets) {
    try {
      await cloudinary.uploader.destroy(asset.publicId, {
        resource_type: asset.resourceType,
        type: "authenticated",
      });
    } catch (error) {
      console.error("Evidence cleanup failed:", error);
    }
  }
}

// POST: Submit complaint with optional evidence
export async function POST(req) {
  const uploadedAssets = [];
  let complaintSaved = false;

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

    if (!user || !user.isActive || user.role !== "STUDENT") {
      return NextResponse.json(
        { success: false, message: "Student access required" },
        { status: 403 }
      );
    }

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

    const formData = await req.formData();

    const body = {
      title: formData.get("title"),
      description: formData.get("description"),
      category: formData.get("category"),
    };

    const result = complaintSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid complaint data",
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const files = formData.getAll("evidence");

    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { success: false, message: "Maximum 5 files allowed" },
        { status: 400 }
      );
    }

    // Validate every file before uploading
    const validatedFiles = [];

    for (const file of files) {
      if (typeof file === "string" || file.size === 0) {
        return NextResponse.json(
          { success: false, message: "Invalid evidence file" },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: `${file.name} exceeds 10 MB`,
          },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const detected = await fileTypeFromBuffer(buffer);

      if (!detected || !allowedFiles[detected.mime]) {
        return NextResponse.json(
          {
            success: false,
            message: `Unsupported file format: ${file.name}`,
          },
          { status: 400 }
        );
      }

      validatedFiles.push({
        buffer,
        fileName: file.name,
        ...allowedFiles[detected.mime],
      });
    }

    // Upload validated files
    const evidence = [];

    for (const file of validatedFiles) {
      const uploaded = await uploadToCloudinary(
        file.buffer,
        file.resourceType
      );

      uploadedAssets.push({
        publicId: uploaded.public_id,
        resourceType: file.resourceType,
      });

      evidence.push({
        publicId: uploaded.public_id,
        resourceType: file.resourceType,
        fileType: file.fileType,
        fileName: file.fileName,
        format: uploaded.format,
      });
    }

    // Save complaint in MongoDB
    const complaint = await Complaint.create({
      ...result.data,
      submittedBy: user._id,
      institutionId: user.institutionId,
      evidence,
    });

    complaintSaved = true;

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

    if (!complaintSaved) {
      await deleteUploadedAssets(uploadedAssets);
    }

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}

// GET: Fetch institution complaints
export async function GET() {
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

    const complaints = await Complaint.find({
      institutionId: user.institutionId,
    })
      .populate("submittedBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .lean();

    const formattedComplaints = complaints.map((complaint) => {
      const displayId = `Complaint #${complaint._id
        .toString()
        .slice(-6)
        .toUpperCase()}`;

      // Student: Hide complainant identity and evidence
      if (user.role === "STUDENT") {
        return {
          id: complaint._id,
          title: complaint.title,
          description: complaint.description,
          category: complaint.category,
          status: complaint.status,
          priority: complaint.priority,
          displayId,
          createdAt: complaint.createdAt,
        };
      }

      // Official/Admin: Show complaint details and identity
      return {
        id: complaint._id,
        title: complaint.title,
        description: complaint.description,
        category: complaint.category,
        status: complaint.status,
        priority: complaint.priority,
        displayId,

        submittedBy: complaint.submittedBy
          ? {
              id: complaint.submittedBy._id,
              name: complaint.submittedBy.name,
              email: complaint.submittedBy.email,
            }
          : null,

        assignedTo: complaint.assignedTo
          ? {
              id: complaint.assignedTo._id,
              name: complaint.assignedTo.name,
              email: complaint.assignedTo.email,
            }
          : null,

        evidence: (complaint.evidence || []).map((item) => ({
          fileName: item.fileName,
          fileType: item.fileType,
          uploadedAt: item.uploadedAt,
        })),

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

export async function PATCH(req, { params }) {
  try {
    // 1. Authentication
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Please login first" },
        { status: 401 }
      );
    }

    await connectDB();

    // 2. Fetch user from database
    const user = await User.findById(session.user.id);

    if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, message: "Access denied" },
        { status: 403 }
      );
    }

    // 3. Only Official and Admin can update status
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

    // 4. Validate complaint ID
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid complaint ID" },
        { status: 400 }
      );
    }

    // 5. Read request body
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

    // 6. Validate status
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

    // 7. Find complaint within user's institution and update status
    const complaint = await Complaint.findOneAndUpdate(
      {
        _id: id,
        institutionId: user.institutionId,
      },
      {
        $set: { status },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!complaint) {
      return NextResponse.json(
        { success: false, message: "Complaint not found" },
        { status: 404 }
      );
    }

    // 8. Return updated complaint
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

