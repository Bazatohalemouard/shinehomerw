import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
const COOKIE="shine_customer_session";
function secret(){const value=process.env.ADMIN_SESSION_SECRET;if(!value||value.length<32)throw new Error("ADMIN_SESSION_SECRET must be configured.");return new TextEncoder().encode(value);}
export async function createCustomerSession(id:string){const token=await new SignJWT({role:"customer"}).setProtectedHeader({alg:"HS256"}).setSubject(id).setIssuedAt().setExpirationTime("30d").sign(secret());const jar=await cookies();jar.set(COOKIE,token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:30*24*60*60});}
export async function getCustomerSession(){try{const jar=await cookies();const token=jar.get(COOKIE)?.value;if(!token)return null;const {payload}=await jwtVerify(token,secret());if(payload.role!=="customer"||!payload.sub)return null;return {userId:payload.sub};}catch{return null;}}
export async function destroyCustomerSession(){const jar=await cookies();jar.set(COOKIE,"",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:0});}
