import { NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
export async function POST(req:Request){
 try{
  const {email}=await req.json(); if(typeof email!=="string")return NextResponse.json({error:"Enter your admin email."},{status:400});
  const admin=await prisma.adminUser.findUnique({where:{email:email.trim().toLowerCase()}});
  // Always return the same message to avoid revealing registered admin emails.
  if(admin){
   await prisma.passwordResetToken.deleteMany({where:{adminId:admin.id}});
   const token=randomBytes(32).toString("hex"); const tokenHash=createHash("sha256").update(token).digest("hex");
   await prisma.passwordResetToken.create({data:{adminId:admin.id,tokenHash,expiresAt:new Date(Date.now()+30*60*1000)}});
   const url=`${process.env.APP_URL}/admin/reset?token=${token}`;
   const transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:process.env.SMTP_SECURE==="true",auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD}});
   await transporter.sendMail({from:process.env.SMTP_FROM||process.env.SMTP_USER,to:admin.email,subject:"SHINE HOME admin password reset",text:`Use this link within 30 minutes to reset your password: ${url}`});
  }
  return NextResponse.json({success:true,message:"If that admin email exists, a reset link has been sent."});
 }catch{return NextResponse.json({error:"Password reset email could not be sent. Check SMTP settings."},{status:500});}
}
