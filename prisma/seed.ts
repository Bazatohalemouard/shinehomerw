import "dotenv/config";
import {PrismaClient} from '@prisma/client';
const prisma=new PrismaClient();
const items=[
['Double Door Refrigerator 250L','double-door-refrigerator-250l','Refrigerators','Midea',685000,'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=900&q=85',8],
['Front Load Washing Machine 8kg','front-load-washing-machine-8kg','Washing Machines','Hisense',795000,'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=900&q=85',5],
['Smart LED Television 55 inch','smart-led-television-55','Televisions','Samsung',890000,'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=85',6],
['Microwave Oven 25L','microwave-oven-25l','Kitchen Appliances','Hisense',185000,'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?auto=format&fit=crop&w=900&q=85',12],
['Electric Steam Iron','electric-steam-iron','Small Appliances','Philips',48000,'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=85',25],
['Powerful Blender 1.5L','powerful-blender-15l','Kitchen Appliances','Sonifer',65000,'https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=900&q=85',18],
['Electric Kettle Stainless Steel','electric-kettle-stainless-steel','Kitchen Appliances','Sayona',32000,'https://images.unsplash.com/photo-1608488856278-9f0a4c5b7b6b?auto=format&fit=crop&w=900&q=85',30],
['Gas Cooker 4 Burner with Oven','gas-cooker-4-burner','Kitchen Appliances','Mika',425000,'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=85',4],
['Standing Water Dispenser Hot & Cold','water-dispenser-hot-cold','Home Appliances','Von',195000,'https://images.unsplash.com/photo-1616118132534-381148898bb4?auto=format&fit=crop&w=900&q=85',9],
['Vacuum Cleaner 2000W','vacuum-cleaner-2000w','Cleaning Appliances','Samsung',225000,'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=900&q=85',7],
['Air Conditioner 12000 BTU','air-conditioner-12000-btu','Climate Control','Midea',780000,'https://images.unsplash.com/photo-1631545806609-6c6c6f4b4a3a?auto=format&fit=crop&w=900&q=85',3],
['Rice Cooker 1.8L','rice-cooker-18l','Kitchen Appliances','Sonifer',59000,'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=900&q=85',16],
['Electric Food Chopper','electric-food-chopper','Kitchen Appliances','RAF',39000,'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=900&q=85',21],
['LED Ceiling Light Set','led-ceiling-light-set','Lighting & Electrical','Generic',28000,'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85',40],
['Extension Power Strip 6 Way','extension-power-strip-6-way','Lighting & Electrical','Generic',18000,'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=85',35],
['Wall Fan 16 inch','wall-fan-16-inch','Climate Control','Sayona',75000,'https://images.unsplash.com/photo-1524230572899-a752b3835840?auto=format&fit=crop&w=900&q=85',10]
] as const;
const categoryNames=["Home & Kitchen Appliances", "Home Appliances", "Kitchen", "Electronics", "Electronic Gadgets", "TVs & Entertainment", "Phone Accessories", "Computer & Accessories", "Cameras & Photography", "Headphones & Audio", "Lighting & Selfie Equipment", "Office Equipment", "Personal Care", "Health & Personal Care", "Beauty & Grooming", "Furniture", "Home Décor", "Everyday Essentials", "Sports & Outdoor", "Baby & Kids", "Toys & Games", "Automotive Accessories", "Watches", "Bags & Travel", "Musical Instruments", "Made in Rwanda", "Refrigerators", "Washing Machines", "Televisions", "Small Appliances", "Cleaning Appliances", "Climate Control", "Lighting & Electrical"];
async function main(){for(const name of categoryNames){const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");await prisma.category.upsert({where:{slug},update:{},create:{name,slug}})}for(const [name,slug,category,brand,price,image,stock] of items){await prisma.product.upsert({where:{slug},update:{},create:{name,slug,category,brand,price,image,stock,description:'Please contact SHINE HOME LTD for specifications and current availability.'}})}}
main().finally(()=>prisma.$disconnect());
