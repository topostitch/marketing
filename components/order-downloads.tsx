"use client";
import { useState } from "react";
import s from "@/app/marketing-layout.module.css";
export default function OrderDownloads({orderId,access}:{orderId:string;access:string}) {
 const [files,setFiles]=useState<{assetId:string;unitId:string;format:string;signedUrl:string}[]>([]);
 const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
 async function load() { setBusy(true);setFiles([]);try {const res=await fetch("/api/order/files",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderId,access})}); if(!res.ok) throw new Error();const result=await res.json();setFiles(result.deliveries);setMessage("Download links are valid for 15 minutes. Request fresh links if they expire.");}catch {setMessage("Access is unavailable or expired. Contact TopoStitch for assistance.");}finally {setBusy(false);} }
 return <section aria-label="Approved deliverables"><h2>Your approved files</h2><p>Only quality-approved files associated with this order can be released.</p><button className={s.button} onClick={load} disabled={busy}>{busy?"Verifying access…":"Get secure download links"}</button><p role="status">{message}</p><ul>{files.map(file=><li key={file.assetId}><a href={file.signedUrl} rel="noreferrer">Download {file.format.toUpperCase()} — product {file.unitId}</a></li>)}</ul><p>Downloading files does not change your product return-shipping status.</p></section>;
}
