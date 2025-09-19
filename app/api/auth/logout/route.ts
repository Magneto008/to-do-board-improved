import { NextResponse } from "next/server";
import { cookieTokenKey } from "@/app/constants";

export async function POST() {
  const res = NextResponse.json({ message: "Logged out" });
  res.cookies.set(cookieTokenKey, "", { path: "/", maxAge: 0 });
  return res;
}
