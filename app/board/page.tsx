import { redirect } from "next/navigation";
import Board from "../components/Board";
import { verifyUser } from "../lib/auth";

export default async function BoardPage() {
  const user = await verifyUser();

  if (!user) redirect("/auth");

  return <Board />;
}
