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
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const token = jwt.sign({ userId: user._id, email: user.email }, secret, {
      expiresIn: "7d",
    });

    const response = NextResponse.json({
      message: "Login successful",
      username: user.username,
      email: user.email,
    });

    response.cookies.set(cookieTokenKey, token, {
      httpOnly: true,
      path: "/",
      sameSite: "strict",
    });

    return response;
  } catch (error) {
    console.error("Login failed", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
