import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { connectDB } from "@/lib/db";
import User from "@/models/user";
import { registerSchema } from "@/lib/validations/user.schema";

export async function POST(req){
    try {
        const body=await req.json();
        const result = registerSchema.safeParse(body);
        if(!result.success){
        return NextResponse.json({
                 success: false,
                 errors: result.error.flatten().fieldErrors,
        },{status:400})
    }
    const{name,email,password}=result.data;
    await connectDB();
    const existingUSer=await User.findOne({
        email:email.toLowerCase()
    })
    if(existingUSer){
         return NextResponse.json(
                {
                    success: false,
                    message: "Email already registered",
                },
                { status: 409 }
            );
        }
    const passwordHash=await bcrypt.hash(password,12)
    const user=await User.create({
            name,
            email: email.toLowerCase(),
            passwordHash,
            role: "STUDENT",
    })
     return NextResponse.json(
            {
                success: true,
                message: "Student registered successfully",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
            },
            { status: 201 }
        );
    } catch (error) {
         console.error("Registration error:", error);

        // Handle duplicate-key race condition
        if (error.code === 11000) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Email already registered",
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