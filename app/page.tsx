import { redirect } from "next/navigation";
import { officer } from "../lib/auth";
import Dashboard from "./dashboard";

export default async function Page() {
  if (!(await officer())) redirect("/login");
  return <Dashboard />;
}
