import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
const slugify=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
export async function GET(){if(!await getSession())return NextResponse.json({error:"Unauthorized"},{status:401});return NextResponse.json(await prisma.category.findMany({include:{children:true},orderBy:{name:"asc"}}));}
export async function POST(req:Request){
 if(!await getSession())return NextResponse.json({error:"Unauthorized"},{status:401});
 try{const b=await req.json(),name=String(b.name||"").trim();if(!name)return NextResponse.json({error:"Category name required."},{status:400});
 const c=await prisma.category.create({data:{name,slug:slugify(name),parentId:b.parentId||null}});return NextResponse.json(c,{status:201});}
 catch{return NextResponse.json({error:"Category already exists or could not be created."},{status:400});}
}
export async function DELETE(req:Request){
 if(!await getSession())return NextResponse.json({error:"Unauthorized"},{status:401});
 try{const {id}=await req.json();const c=await prisma.category.findUnique({where:{id:String(id)}});if(!c)return NextResponse.json({error:"Not found"},{status:404});
 const count=await prisma.product.count({where:{category:c.name}});if(count)return NextResponse.json({error:"This category is used by products. Reassign those products first."},{status:409});
 await prisma.category.delete({where:{id:c.id}});return NextResponse.json({success:true});}catch{return NextResponse.json({error:"Could not delete category."},{status:400});}
}
