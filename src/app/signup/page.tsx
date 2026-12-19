import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Create a free KoFi account with your phone number. No password needed.",
};

export default function SignUpPage() {
  return <AuthPage signUp />;
}
