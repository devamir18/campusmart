import { NextResponse } from "next/server";
import { loginUser, AuthError } from "@/src/controllers/usercontroller";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { token, user, store } = await loginUser(body);

    const response = NextResponse.json(
      { message: "Login successful", user, store },
      { status: 200 }
    );

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.statusCode }
      );
    }
    console.error("Login error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}