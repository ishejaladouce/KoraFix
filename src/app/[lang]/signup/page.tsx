import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Create your account"),
    description: t("Create a free KoFi account with your phone number. No password needed."),
  };
}

export default function SignUpPage() {
  return <AuthPage signUp />;
}
