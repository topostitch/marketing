import { NextResponse } from "next/server";
import { Resend } from "resend";
import { audiences, contactEmail } from "@/lib/contact-options";
import { saveInquiry } from "@/lib/inquiries";
import { guardedBody } from "@/lib/submission-guard";

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

const unavailable = "We couldn’t send your message. Try again or email us directly.";
const categories = new Map<string, string>(audiences.map(({ id, title }) => [id, title]));
categories.set("other", "Other inquiry");

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await guardedBody(request, { limit: 6, namespace: "website-contact" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "Please wait a minute before trying again." || message === "Please try again later.") {
      return fail(message, 429);
    }
    if (message === "Submission is too large.") return fail(message, 413);
    return fail("Please submit the form from the Contact page.", 400);
  }

  const field = (key: string) => typeof body[key] === "string" ? body[key].trim() : "";
  const name = field("name");
  const email = field("email");
  const category = categories.get(field("category"));
  const description = field("description");
  const company = field("company");
  const website = field("website");
  const inquiryId = field("inquiryId");

  if (field("companyFax")) return fail("This submission could not be accepted.", 400);
  if (!name || !email || !category || !description) {
    return fail("Enter your name, email, inquiry category, and project description.", 400);
  }
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || email.length > 254) {
    return fail("Enter a valid email address.", 400);
  }
  if (name.length > 120 || description.length > 5000 || company.length > 200 || website.length > 1000) {
    return fail("Shorten the text in your inquiry and try again.", 400);
  }
  if (website && !/^https?:\/\//i.test(website)) {
    return fail("Enter a website URL starting with https:// or http://.", 400);
  }
  if (website && !URL.canParse(website)) return fail("Enter a valid website URL.", 400);
  if (!/^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i.test(inquiryId)) {
    return fail("Reload the Contact page and try again.", 400);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error("Contact mail sender is missing configuration.");
    return fail(unavailable, 503);
  }

  try {
    await saveInquiry({
      id: inquiryId,
      name,
      email,
      organization: company,
      storeUrl: website,
      interest: "website-contact",
      message: description,
      intake: { category },
    });
  } catch {
    console.error("Website inquiry storage failed.", { inquiryId });
    return fail(unavailable, 503);
  }

  try {
    const { data, error } = await new Resend(apiKey).emails.send(
      {
        from,
        to: contactEmail,
        replyTo: email,
        subject: "New TopoStitch project inquiry",
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          `Inquiry category: ${category}`,
          `Company: ${company || "Not provided"}`,
          `Website: ${website || "Not provided"}`,
          "",
          description,
        ].join("\n"),
      },
      { idempotencyKey: `website-contact/${inquiryId}` },
    );

    if (error || !data?.id) {
      console.error("Contact mail was rejected.", { inquiryId, code: error?.name });
      return fail(unavailable, 502);
    }

    console.info("Contact mail accepted.", { inquiryId, messageId: data.id });
    return NextResponse.json({ success: true });
  } catch {
    console.error("Contact mail request failed.", { inquiryId });
    return fail(unavailable, 502);
  }
}
