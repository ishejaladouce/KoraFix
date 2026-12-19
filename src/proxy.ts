import { type NextRequest, NextResponse } from "next/server";
import { DEFAULT_LANGUAGE, isLanguage, LANGUAGE_COOKIE } from "@/i18n/languages";
import { getApplication, homeFor } from "@/lib/applications";
import { auth } from "@/lib/auth";
import { hasRealName } from "@/lib/format";
import { ruleFor, type Role } from "@/lib/roles";
import { safePath } from "@/lib/safe-path";

/*
  Runs before every page:
  1. private pages: is this person logged in, and is it their page? (rules in src/lib/roles.ts)
  2. opens the page in the visitor's language. "/services" shows src/app/[lang]/services,
     and the address in the browser stays "/services".
  This is only the first door. Every page and every action checks again on the server.
*/
export async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const go = (path: string) => NextResponse.redirect(new URL(path, request.url));
  const show = () => {
    const saved = request.cookies.get(LANGUAGE_COOKIE)?.value;
    const url = request.nextUrl.clone();
    url.pathname = `/${isLanguage(saved) ? saved : DEFAULT_LANGUAGE}${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(url);
  };

  const rule = ruleFor(pathname);
  const logIn = pathname === "/login" || pathname === "/signup";
  const dashboard = pathname === "/dashboard"; // simply means "my own page"
  if (!rule && !logIn && !dashboard) return show();

  const session = await auth.api.getSession({ headers: request.headers });
  if (session?.user.suspended) return logIn ? show() : go("/login?suspended=1");

  // Not logged in: go to log-in, then come back here after
  if (!session) {
    if (logIn) return show();
    return go(dashboard ? "/login" : `/login?next=${encodeURIComponent(pathname + search)}`);
  }

  const person = {
    role: (session.user.role ?? "CUSTOMER") as Role,
    phone: session.user.phoneNumber ?? "",
  };
  const next = safePath(searchParams.get("next"));

  // New people tell us their name first
  if (!hasRealName(session.user.name)) {
    if (pathname === "/welcome") return show();
    const back = rule ? pathname + search : next;
    return go(back ? `/welcome?next=${encodeURIComponent(back)}` : "/welcome");
  }

  // Already logged in? Skip the log-in and sign-up pages.
  if (logIn || dashboard) return go(next ?? (await homeFor(person)));

  // Someone else's page: explain it kindly
  if (rule && !rule.roles.includes(person.role)) {
    return go((await getApplication(person)) ? "/application" : "/no-access");
  }
  return show();
}

export const config = {
  // Every page, but not the files: pictures, scripts, /api, sitemap.xml
  matcher: ["/((?!api/|_next/|_vercel/|.*\\.[\\w]+$).*)"],
};
