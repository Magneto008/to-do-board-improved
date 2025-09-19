import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookieTokenKey } from "@/app/constants";
import Home from "./components/Home";

export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieTokenKey)?.value;

  if (token) redirect("/board");

  return <Home />;
}
