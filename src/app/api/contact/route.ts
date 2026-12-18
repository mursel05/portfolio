import { EMAIL } from "@/lib/info";
import { NextResponse } from "next/server";
import { Resend } from "resend";

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (typeof body.company === "string" && body.company.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = String(body.name ?? "")
    .trim()
    .slice(0, 100);
  const email = String(body.email ?? "")
    .trim()
    .slice(0, 150);
  const message = String(body.message ?? "")
    .trim()
    .slice(0, 3000);

  if (!name || !isEmail(email) || message.length < 10) {
    return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const to = EMAIL;

  if (!apiKey || !fromEmail || !to) {
    console.error("[contact] missing config", {
      RESEND_API_KEY: Boolean(apiKey),
      RESEND_FROM_EMAIL: Boolean(fromEmail),
    });
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: `Mursal <${fromEmail}>`,
    to,
    replyTo: email,
    subject: `New message from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
  });

  if (error) {
    // Logged without the sender's details; the Resend message says why it was rejected
    // (e.g. unverified domain, testing-sender restriction, invalid key).
    console.error("[contact] resend send failed", {
      name: error.name,
      statusCode: error.statusCode,
      message: error.message,
    });
    return NextResponse.json({ error: "Send failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
