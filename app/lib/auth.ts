import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { cookieTokenKey } from "@/app/constants";

const secret = process.env.JWT_SECRET!;

export async function verifyUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieTokenKey)?.value;

  if (!token) return null;

  try {
    const decoded = jwt.verify(token, secret) as {
      userId: string;
      email: string;
    };
    return decoded;
  } catch {
    return null;
  }
}
