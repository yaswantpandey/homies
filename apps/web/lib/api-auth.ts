import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, getSupabaseServerPublic } from "./supabase-admin";

export interface AuthPrincipal {
  uid: string;
  email: string;
  admin: boolean;
}

export async function authenticate(req: NextRequest, adminOnly = false) {
  const header = req.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  const jwt = header.slice(7).trim();
  if (!jwt) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  try {
    const server = getSupabaseAdmin();
    const supabase = server ?? getSupabaseServerPublic();
    if (!supabase) {
      return {
        error: NextResponse.json({ error: "Authentication unavailable" }, { status: 503 }),
      };
    }

    const { data, error } = await supabase.auth.getUser(jwt);
    if (error || !data?.user) {
      return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
    }

    const user = data.user;
    if (user.banned_until) {
      const untilMs = Date.parse(user.banned_until);
      if (Number.isFinite(untilMs) && untilMs > Date.now()) {
        return { error: NextResponse.json({ error: "Account suspended" }, { status: 403 }) };
      }
    }

    // Read admin privilege strictly from server-controlled app_metadata (never user_metadata).
    const appMeta = (user.app_metadata ?? {}) as Record<string, unknown>;
    const isAdmin = appMeta.admin === true || appMeta.role === "admin";
    if (adminOnly && !isAdmin) {
      return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
    }

    // A customer suspension must also take effect for already signed-in sessions.
    if (server) {
      const { data: profile, error: profileError } = await server
        .from("profiles")
        .select("account_status")
        .eq("id", user.id)
        .maybeSingle();
      if (profileError) {
        return { error: NextResponse.json({ error: "Unable to check account status" }, { status: 503 }) };
      }
      if (profile?.account_status === "SUSPENDED") {
        return { error: NextResponse.json({ error: "Account suspended" }, { status: 403 }) };
      }
    }

    const principal: AuthPrincipal = {
      uid: user.id,
      email: typeof user.email === "string" ? user.email : "",
      admin: isAdmin,
    };
    return { principal };
  } catch {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
}
