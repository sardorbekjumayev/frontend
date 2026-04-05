import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { buildBackendUrl, clearUserAuthCookie, parseBackendJson, USER_AUTH_COOKIE } from "@/lib/server-auth";

export async function GET() {
    const token = (await cookies()).get(USER_AUTH_COOKIE)?.value;

    if (!token) {
        return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
    }

    const backendResponse = await fetch(buildBackendUrl("/me"), {
        headers: {
            "Accept": "application/json",
            "Authorization": `Bearer ${token}`,
        },
    });

    const data = await parseBackendJson(backendResponse);

    if (!backendResponse.ok) {
        const response = NextResponse.json(
            { message: data.message || "Unauthenticated." },
            { status: backendResponse.status || 401 }
        );
        clearUserAuthCookie(response);
        return response;
    }

    return NextResponse.json(data);
}
