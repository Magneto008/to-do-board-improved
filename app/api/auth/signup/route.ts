import dbConnect from "@/app/lib/dbConnect";
import { User } from "@/app/lib/Model/userDetails";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { cookieTokenKey } from "@/app/constants";
import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET!;

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const { username, email, password } = await request.json();

    if (!username || !email || !password) {
      return NextResponse.json(
        { error: "Username, email, and password are required" },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Username or email already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email },
      secret,
      { expiresIn: "7d" }
    );

    const response = NextResponse.json({
      message: "User registered successfully",
      userId: newUser._id,
      username: newUser.username,
      email: newUser.email,
    });

    response.cookies.set(cookieTokenKey, token, {
      httpOnly: true,
      path: "/",
      sameSite: "strict",
    });

    return response;
  } catch (error: any) {
    console.error("Signup failed:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { error: "Username or email already exists" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Signup failed. Please try again." },
      { status: 500 }
    );
  }
}
