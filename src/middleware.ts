import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import {jwtVerify} from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);
export async function middleware (req:NextRequest){
    const {pathname} = req.nextUrl;

    if(pathname.startsWith("/admin/login")){
        return NextResponse.next();
    }

    const token =req.cookies.get("Admin_token")?.value;

    if(!token){
        return NextResponse.redirect(new URL("/admin/login",req.url));
    }


    try {
        await jwtVerify(token,secret);
        return NextResponse.next();
        
    } catch (error) {
        return NextResponse.redirect(new URL("/admin/login",req.url));
        
    }
}

export const config={
    matcher:["/admin/:path*"],
}