import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { buildBackendUrl, clearUserAuthCookie, USER_AUTH_COOKIE } from "@/lib/server-auth";

export async function POST() {
    const token = (await cookies()).get(USER_AUTH_COOKIE)?.value;

    if (token) {
        await fetch(buildBackendUrl("/logout"), {
            method: "POST",
            headers: {
                "Accept": "application/json",
                "Authorization": `Bearer ${token}`,
            },
        }).catch(() => null);
    }

    const response = NextResponse.json({ ok: true });
    clearUserAuthCookie(response);
    return response;
}
