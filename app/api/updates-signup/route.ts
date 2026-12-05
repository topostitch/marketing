import { NextResponse } from "next/server";
import { upsertRecord } from "@/lib/pilot-storage";
import { guardedBody } from "@/lib/submission-guard";

const acceptedFields = new Set(["email", "consent", "companyFax"]);
const headers = { "Cache-Control": "no-store" };
const error = (message: string, status: number) =>
  NextResponse.json({ error: message }, { status, headers });

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await guardedBody(request, { limit: 5, namespace: "website-updates-signup" });
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "";
    if (message === "Please wait a minute before trying again." || message === "Please try again later.") {
      return error("Please wait a minute before trying again.", 429);
    }
    return error("Please submit the signup from the TopoStitch website.", 400);
  }
  if (Object.keys(body).some((key) => !acceptedFields.has(key))) {
    return error("Please submit the signup from the TopoStitch website.", 400);
  }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const emailPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/;
  if (body.consent !== true || body.companyFax || email.length > 254 || !emailPattern.test(email)) {
    return error("Enter a valid email address to request updates.", 400);
  }

  try {
    // Upsert by email without ever clearing an unsubscribe or changing the record creation time.
    await upsertRecord(encodeURIComponent("Website Opt-ins"), "Email", {
      Email: email,
      Source: "Website · footer",
      "Consent version": "footer-updates-v1",
    });
    return NextResponse.json({ saved: true }, { headers });
  } catch {
    console.error("Website updates signup could not be stored.");
    return error("We couldn’t save your request. Please try again.", 503);
  }
}
