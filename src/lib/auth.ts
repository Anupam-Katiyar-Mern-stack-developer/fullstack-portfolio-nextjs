import { SignJWT,jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = new TextEncoder().encode(process.env.JWT_SECRET!);

export async function signAdminToken(payload:{id:string; email:string}){
    return new SignJWT(payload)
        .setProtectedHeader({alg:"HS256"})
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(secret);
}


export async function verifyAdminSession(){
    const cookieStore =await cookies();
    const token =cookieStore.get("Admin_token")?.value;

    if(!token) return null;

    try {
        const {payload } =await jwtVerify(token,secret);
        return payload as {id:string;email:string};
        
    } catch (error) {
        return null;
    }
}


export async function requireAdmin(){
    const session =await verifyAdminSession();

    if(!session){
        throw new Error("Unauthorized: Admin login required");
    }

    return session;
}