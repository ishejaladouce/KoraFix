import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { HOME_FOR_ROLE, type Role } from "@/lib/roles";

// Who may open which section (admin may open everything)
const ACCESS: { prefix: string; roles: Role[] }[] = [
  { prefix: "/admin", roles: ["ADMIN"] },
  { prefix: "/fundi", roles: ["FUNDI", "ADMIN"] },
  { prefix: "/shop", roles: ["SHOP", "ADMIN"] },
  { prefix: "/account", roles: ["CUSTOMER", "FUNDI", "SHOP", "ADMIN"] },
  { prefix: "/orders", roles: ["CUSTOMER", "FUNDI", "SHOP", "ADMIN"] },
];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await auth.api.getSession({ headers: request.headers });
  const role = (session?.user.role ?? "CUSTOMER") as Role;
  const home = new URL(HOME_FOR_ROLE[role] ?? "/account", request.url);

  // Already logged in? Skip the log-in and sign-up pages.
  if (pathname === "/login" || pathname === "/signup") {
    return session ? NextResponse.redirect(home) : NextResponse.next();
  }

  // Not logged in: go to log-in, then come back here after.
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/dashboard") {
      loginUrl.searchParams.set("next", pathname + search);
    }
    return NextResponse.redirect(loginUrl);
  }

  // "/dashboard" simply means "my own page"
  if (pathname === "/dashboard") {
    return NextResponse.redirect(home);
  }

  // Wrong section for this role: send them to their own page
  const rule = ACCESS.find(
    (r) => pathname === r.prefix || pathname.startsWith(`${r.prefix}/`),
  );
  if (rule && !rule.roles.includes(role)) {
    return NextResponse.redirect(home);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/fundi/:path*",
    "/shop/:path*",
    "/account/:path*",
    "/orders/:path*",
    "/dashboard",
    "/login",
    "/signup",
  ],
};