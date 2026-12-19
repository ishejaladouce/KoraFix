import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Log in"),
    description: t("Log in to KoFi with your phone number. No password needed."),
  };
}

export default function LoginPage() {
  return <AuthPage />;
}
