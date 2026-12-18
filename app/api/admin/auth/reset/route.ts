import { NextResponse } from "next/server";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
export async function POST(req:Request){
 try{
  const {token,password}=await req.json();
  if(typeof token!=="string"||typeof password!=="string"||password.length<12||password.length>200)return NextResponse.json({error:"Use a reset link and a password of at least 12 characters."},{status:400});
  const tokenHash=createHash("sha256").update(token).digest("hex");
  const record=await prisma.passwordResetToken.findUnique({where:{tokenHash}});
  if(!record||record.expiresAt<new Date())return NextResponse.json({error:"This reset link is invalid or expired."},{status:400});
  const passwordHash=await bcrypt.hash(password,12);
  await prisma.$transaction([prisma.adminUser.update({where:{id:record.adminId},data:{passwordHash}}),prisma.passwordResetToken.deleteMany({where:{adminId:record.adminId}})]);
  return NextResponse.json({success:true,message:"Password updated. You can sign in now."});
 }catch{return NextResponse.json({error:"Could not reset password."},{status:500});}
}
