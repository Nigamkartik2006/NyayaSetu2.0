
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function requireApiAuth() {
  const session = await auth();

  if (!session?.user) {
    return {
      user: null,
      error: NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please login first.",
        },
        { status: 401 }
      ),
    };
  }

  return {
    user: session.user,
    error: null,
  };
}

export async function requireApiRole(allowedRoles) {
  const result = await requireApiAuth();

  if (result.error) {
    return result;
  }

  const roles = Array.isArray(allowedRoles)
    ? allowedRoles
    : [allowedRoles];

  if (!roles.includes(result.user.role)) {
    return {
      user: null,
      error: NextResponse.json(
        {
          success: false,
          message: "Forbidden. You don't have permission.",
        },
        { status: 403 }
      ),
    };
  }

  return result;
}
