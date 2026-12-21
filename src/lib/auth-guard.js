import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function requireAuth(){
    const session=await auth()
    if(!session?.user){
        redirect("/api/auth/signin")
    }
    return session.user;
}
export async function requireRole(allowedRoles){
    const user=await requireAuth();
     const roles = Array.isArray(allowedRoles)
    ? allowedRoles
    : [allowedRoles];
    if(!roles.includes(user.role)){
        redirect("/unauthorized");
    }
    return user;
}