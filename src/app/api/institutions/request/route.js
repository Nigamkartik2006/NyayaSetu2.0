import { connectDB } from "@/lib/db";
import { institutionSchema } from "@/lib/validations/institution.schema";
import Institution from "@/models/Institution";
import { NextResponse } from "next/server";

export async function POST(req){
    try {
         const body=await req.json();
         const result =institutionSchema.safeParse(body)
         if(!result.success){
            return NextResponse.json({
                 success: false,
                 errors: result.error.flatten().fieldErrors,
            }, { status: 400 })
         }
         const {name,code,email,address}=result.data;
         await connectDB();
         const existingInstitution=await Institution.findOne({code});
         if (existingInstitution) {
      return NextResponse.json(
        {
          success: false,
          message: "Institution code already exists",
        },
        { status: 409 }
      );
    }

    const institution = await Institution.create({
        name,
        code,
        email,
        address
    })
       return NextResponse.json(
      {
        success: true,
        message: "Institution onboarding request submitted",
        institution: {
          id: institution._id,
          name: institution.name,
          code: institution.code,
          status: institution.status,
        },
      },
      { status: 201 }
    );
    } catch (error) {
    console.error("Institution request error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "Institution code already exists",
        },
        { status: 409 }
      );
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