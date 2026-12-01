import { NextResponse } from "next/server";
import { authorizedDeliveries } from "@/lib/fulfillment-bridge";
import { guardedBody } from "@/lib/submission-guard";
export async function POST(request:Request) {
 const headers={"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer"};
 try {const body=await guardedBody(request); if(typeof body.orderId!=="string" || typeof body.access!=="string") throw new Error(); return NextResponse.json(await authorizedDeliveries(body.orderId,body.access),{headers});}
 catch {return NextResponse.json({error:"Delivery access is unavailable or expired. Contact TopoStitch for assistance."},{status:403,headers});}
}
