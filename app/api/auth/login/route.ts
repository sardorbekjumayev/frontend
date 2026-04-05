import { NextResponse } from "next/server";
import { buildBackendUrl, parseBackendJson, setUserAuthCookie } from "@/lib/server-auth";

export async function POST(request: Request) {
    const body = await request.text();

    const backendResponse = await fetch(buildBackendUrl("/login"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        body,
    });

    const data = await parseBackendJson(backendResponse);

    if (!backendResponse.ok || typeof data.access_token !== "string") {
        return NextResponse.json(
            { message: data.message || "Login failed." },
            { status: backendResponse.status || 500 }
        );
    }

    const response = NextResponse.json({ user: data.user });
    setUserAuthCookie(response, data.access_token);
    return response;
}
