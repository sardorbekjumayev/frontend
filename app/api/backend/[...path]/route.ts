import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { buildBackendUrl, clearUserAuthCookie, USER_AUTH_COOKIE } from "@/lib/server-auth";

const HOP_BY_HOP_HEADERS = new Set([
    "connection",
    "content-length",
    "cookie",
    "host",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailer",
    "transfer-encoding",
    "upgrade",
]);

async function forwardRequest(request: Request, params: { path: string[] }) {
    const token = (await cookies()).get(USER_AUTH_COOKIE)?.value;
    const requestUrl = new URL(request.url);
    const backendUrl = buildBackendUrl(`/${params.path.join("/")}`, requestUrl.search);
    const headers = new Headers();

    request.headers.forEach((value, key) => {
        if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase()) && key.toLowerCase() !== "authorization") {
            headers.set(key, value);
        }
    });

    headers.set("Accept", "application/json");

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const backendResponse = await fetch(backendUrl, {
        method: request.method,
        headers,
        body: request.method === "GET" || request.method === "HEAD"
            ? undefined
            : new Uint8Array(await request.arrayBuffer()),
        redirect: "manual",
    });

    const responseHeaders = new Headers();
    backendResponse.headers.forEach((value, key) => {
        if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
            responseHeaders.set(key, value);
        }
    });

    const response = new NextResponse(await backendResponse.arrayBuffer(), {
        status: backendResponse.status,
        headers: responseHeaders,
    });

    if (backendResponse.status === 401) {
        clearUserAuthCookie(response);
    }

    return response;
}

export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
    return forwardRequest(request, await context.params);
}

export async function POST(request: Request, context: { params: Promise<{ path: string[] }> }) {
    return forwardRequest(request, await context.params);
}

export async function PUT(request: Request, context: { params: Promise<{ path: string[] }> }) {
    return forwardRequest(request, await context.params);
}

export async function PATCH(request: Request, context: { params: Promise<{ path: string[] }> }) {
    return forwardRequest(request, await context.params);
}

export async function DELETE(request: Request, context: { params: Promise<{ path: string[] }> }) {
    return forwardRequest(request, await context.params);
}
