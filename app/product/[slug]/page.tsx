import Link from "next/link";
import {notFound} from "next/navigation";
import {prisma} from "@/lib/prisma";
import {products as demoProducts} from "@/lib/products";
export const dynamic="force-dynamic";
const money=(n:number)=>new Intl.NumberFormat("en-RW").format(n)+" RWF";
export default async function ProductPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;let p:any=null;
 try{p=await prisma.product.findUnique({where:{slug,active:true}})}catch{}
 if(!p)p=demoProducts.find(x=>x.slug===slug);
 if(!p)notFound();
 return <main className="detail-page"><Link href="/" className="back-link">← Back to shop</Link><div className="detail-grid"><img src={p.image} alt={p.name}/><div><span className="eyebrow">{p.category}</span><h1>{p.name}</h1><p className="detail-brand">Brand: {p.brand||"Contact us"}</p><h2>{money(p.price)}</h2><p>{p.description}</p><p className="stock">{p.stock>0?`Available · ${p.stock} in stock`:"Contact us for availability"}</p><a className="primary-btn" href={`https://wa.me/250798569666?text=${encodeURIComponent("Hello SHINE HOME LTD, I am interested in "+p.name+" listed at "+money(p.price)+". Please confirm availability.")}`}>Enquire / Order on WhatsApp →</a><p className="detail-note">Delivery and payment details are confirmed with our team before your order is finalised.</p></div></div></main>
}
