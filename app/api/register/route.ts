import { NextResponse } from "next/server";
import { registerUser, AuthError } from "@/src/controllers/usercontroller";

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json();
    const { token, user, store } = await registerUser(body);

    const response = NextResponse.json(
      { message: "Registration successful", user, store },
      { status: 201 }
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

    console.error("Register error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}