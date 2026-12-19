import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to KoFi with your phone number. No password needed.",
};

export default function LoginPage() {
  return <AuthPage />;
}
