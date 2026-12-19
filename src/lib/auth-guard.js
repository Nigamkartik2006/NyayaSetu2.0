import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function requireAuth(){
    const session=await auth()
    if(!session.user){
        redirect("/api/auth/signin")
    }
    return session.user;
}
export async function requireRoll(allowedRole){
    const user=requireAuth();
     const roles = Array.isArray(allowedRoles)
    ? allowedRoles
    : [allowedRoles];
    if(!roles.include(user.role)){
        redirect("/unauthorized");
    }
    return user;
}