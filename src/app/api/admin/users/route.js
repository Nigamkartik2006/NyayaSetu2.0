import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/api-guard";
import { success } from "zod";

export async function GET(){
    const {user,error}=await requireApiRole("ADMIN")
    if(error){
        return error;
    }
    return NextResponse.json({
        success:true,
        message:"Admin access granted",
        admin:user.name
    })
}