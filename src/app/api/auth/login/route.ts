import { NextResponse } from "next/server"
import bcrypt from "bcryptjs";
import { signAdminToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();
        console.log(email,password);

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }

        const admin = await prisma.adminUser.findUnique({ where: { email } });
        console.log(admin);
        
        if (!admin) {
            return NextResponse.json({ error: "Invalid creadentials" }, { status: 401 });
        }
        const isValid = await bcrypt.compare(password, admin.passwordHash);

        if (!isValid) {
            return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
        }

        const token = await signAdminToken({ id: admin.id, email: admin.email });

        const res = NextResponse.json({ success: true });
        res.cookies.set("Admin_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 60 * 60 * 24 * 7
        });

        return res;

    } catch (error) {
        return NextResponse.json({ error: "Login failed" }, { status: 500 })
    }
}