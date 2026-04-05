import { NextResponse } from "next/server";

export const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
export const USER_AUTH_COOKIE = "auth_token";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function isSecureCookie() {
    return process.env.NODE_ENV === "production";
}

export function buildBackendUrl(path: string, search = "") {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${BACKEND_API_URL}${normalizedPath}${search}`;
}

export function setUserAuthCookie(response: NextResponse, token: string) {
    response.cookies.set({
        name: USER_AUTH_COOKIE,
        value: token,
        httpOnly: true,
        sameSite: "lax",
        secure: isSecureCookie(),
        path: "/",
        maxAge: COOKIE_MAX_AGE_SECONDS,
    });
}

export function clearUserAuthCookie(response: NextResponse) {
    response.cookies.set({
        name: USER_AUTH_COOKIE,
        value: "",
        httpOnly: true,
        sameSite: "lax",
        secure: isSecureCookie(),
        path: "/",
        maxAge: 0,
    });
}

export async function parseBackendJson(response: Response) {
    return response.json().catch(() => ({}));
}
