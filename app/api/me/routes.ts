import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/src/lib/auth";
import {getCurrentUser , AuthError } from "@/src/controllers/usercontroller";


export async function GET()  {
    try{
        const cookiesStore = await cookies();
        const token = cookiesStore.get("token")?.value;

        if (!token){
            return NextResponse.json({message:"Not authenticated"}, { status:401})
        }

        const payload = await verifySessionToken(token)
        if(!payload){
            return NextResponse.json({message:"Invalid or  expired session"}, {status:401})

        }

        const data = await getCurrentUser(payload.userId);
         return NextResponse.json(data, {status:200})
    } catch (error ) {

        if(error instanceof AuthError) {
            return NextResponse.json(
                {message: error.message},
                {status: error.statusCode   }
            )}

            console.error("Me error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );

    }

}