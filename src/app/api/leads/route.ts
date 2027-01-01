import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { sql } from "@/lib/db";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const source = typeof body.source === "string" ? body.source.trim().slice(0, 64) : "waitlist";
    const planName = typeof body.planName === "string" ? body.planName.trim().slice(0, 64) : null;

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    await sql`
      CREATE TABLE IF NOT EXISTS leads (
        id VARCHAR(128) PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        source VARCHAR(64) NOT NULL,
        plan_name VARCHAR(64),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    const id = `lead-${crypto.randomUUID()}`;
    await sql`
      INSERT INTO leads (id, email, source, plan_name)
      VALUES (${id}, ${email}, ${source}, ${planName});
    `;

    return NextResponse.json({ success: true, id }, { status: 201 });
  } catch (error) {
    console.error("Leads POST error:", error);
    return NextResponse.json({ error: "Failed to save submission." }, { status: 500 });
  }
}
