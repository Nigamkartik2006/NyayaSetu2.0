import { connectDB } from "@/lib/db";
import { NextResponse } from "next/server";

 export async function GET(){
    try {
        await connectDB()
        return NextResponse.json({
            success:true,
            message:"Connected to database successfully"
        })
    } catch (error) {
           console.error("Database connection failed:", error);
        return NextResponse.json({
            success:false,
            message: "Database connection failed"
        },{
            status:500
        })
    }
 }