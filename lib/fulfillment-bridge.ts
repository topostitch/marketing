import type { FulfillmentProgress } from "./order-progress";
function endpoint() {
 if (process.env.VERCEL_ENV === "production") throw new Error("Commercial fulfillment is sandbox only.");
 const raw=process.env.FULFILLMENT_SANDBOX_URL;
 if (!raw) return undefined;
 const url=new URL(raw);
 const local=process.env.NODE_ENV === "development" && ["localhost","127.0.0.1"].includes(url.hostname);
 if ((!local && url.protocol!=="https:") || url.username || url.password || url.search || url.hash) throw new Error("Invalid fulfillment endpoint.");
 // The existing hosted main project must never be used as an implicit sandbox.
 if (url.hostname === "pgdivnlflpmpuwmlhmwi.supabase.co") throw new Error("Use an isolated fulfillment sandbox.");
 return url.href;
}
async function request(body: unknown, privileged: boolean) {
 const url=endpoint();
 if (!url) throw new Error("Fulfillment sandbox not connected.");
 const secret=process.env.FULFILLMENT_BRIDGE_SECRET;
 if (privileged && !secret) throw new Error("Fulfillment bridge not configured.");
 const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json",...(privileged?{"x-topostitch-bridge":secret!}:{})},body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(12000)});
 if(!res.ok) throw new Error("Fulfillment service unavailable.");
 return res.json();
}
export async function registerFulfillment(input: {orderId:string;airtableRecordId:string;sessionId:string;email:string;items:unknown;intakeSaved:boolean}) {
 if (!endpoint()) return;
 await request({action:"register",...input},true);
}
export async function fulfillmentSnapshot(orderId:string):Promise<FulfillmentProgress|undefined> {
 if(!endpoint()) return undefined;
 const result=await request({action:"snapshot",orderId},true);
 if(result.fulfillment===null) return undefined;
 if(result.fulfillment?.version!==1) throw new Error("Invalid fulfillment response.");
 return result.fulfillment;
}
export async function authorizedDeliveries(orderId:string,token:string) {
 if(!/^pilot_[a-f0-9-]{36}_[a-f0-9]{16}$/.test(orderId) || !/^[a-f0-9]{64}$/.test(token)) throw new Error("Invalid delivery access.");
 const result=await request({action:"downloads",orderId,token},false);
 if(!Array.isArray(result.deliveries) || !result.deliveries.length || !Number.isFinite(Date.parse(result.expiresAt)) || Date.parse(result.expiresAt)<=Date.now() || Date.parse(result.expiresAt)>Date.now()+16*60000) throw new Error("Invalid delivery response.");
 for(const file of result.deliveries) { const url=new URL(file.signedUrl); if(url.protocol!=="https:" || !["glb","usdz"].includes(file.format) || !/^[a-f0-9]{64}$/.test(file.sha256)) throw new Error("Invalid delivery file."); }
 return result as {deliveries:{unitId:string;assetId:string;format:string;sha256:string;signedUrl:string}[];expiresAt:string};
}
