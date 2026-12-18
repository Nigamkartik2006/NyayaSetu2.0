
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { connectDB } from "@/lib/db";
import User from "@/models/user";
import { loginSchema } from "@/lib/validations/user.schema";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        const result = loginSchema.safeParse(credentials);

        if (!result.success) {
          return null;
        }

        const { email, password } = result.data;

        await connectDB();

        const user = await User.findOne({
          email: email.toLowerCase(),
        }).select("+passwordHash");

        if (!user || !user.isActive) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          password,
          user.passwordHash
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          institutionId: user.institutionId?.toString() || null,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },
  callbacks:{
    async jwt({token,user}){
        if(user){
            token.id=user.id;
            token.role=user.role;
             token.institutionId = user.institutionId;
        }
        return token;
    },
    async session({session,token}){
        if(token.user){
             session.user.id = token.id;
        session.user.role = token.role;
        session.user.institutionId = token.institutionId;
        }
        return token;
    }
  }
});
