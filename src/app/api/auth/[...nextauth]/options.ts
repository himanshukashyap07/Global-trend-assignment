import bcrypt from "bcryptjs";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { authSchema } from "@/schemas/UserValidationSchema";
export const authOption: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Enter Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(
        credentials: Record<string, string> | undefined,
      ): Promise<any> {
        await dbConnect();
        try {
          if (!credentials?.email || !credentials?.password) {
            return;
          }
          const validateUser = authSchema.safeParse({
            email: credentials.email,
            password: credentials.password,
          });
          if (!validateUser.success) {
            throw new Error("Invalid input data");
          }
          const { email, password } = validateUser.data;
          const user = await User.findOne({ email });

          if (user) {
            // login user
            const isPasswordCorrect = await bcrypt.compare(
              password,
              user.password,
            );
            if (isPasswordCorrect) {
              return user;
            }
            throw new Error("Invalid email or password");
          }

          // create new user if not exist
          const hashedPassword = await bcrypt.hash(password, 10);
          const newUser = await User.create({
            email: email.toLowerCase(),
            password: hashedPassword,
          });
          if (!newUser) {
            throw new Error("Failed to create user");
          }
          return newUser;
        } catch (error) {
          const err = error as Error;
          throw new Error(err.message);
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token._id = user._id?.toString() || "";
        token.email = user.email || "";
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user = {
          _id: token._id,
          email: token.email,
        };
      }
      return session;
    },
  },
  pages: {
    signIn: "/signin",
    error: "/signin",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
