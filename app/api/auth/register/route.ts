import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid details" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    // Never store plain-text passwords — bcrypt hashes with a random salt,
    // so even if the database leaked, passwords aren't directly recoverable.
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    const user = await prisma.user.create({
      data: {
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        email,
        passwordHash,
      },
    });

    return NextResponse.json({ id: user.id, email: user.email });
  } catch (err) {
    // Log the real error to the server terminal so it's easy to debug,
    // but always return valid JSON to the browser instead of crashing silently.
    console.error("Registration failed:", err);
    return NextResponse.json(
      { error: "Could not create account. Please check the server terminal for details." },
      { status: 500 }
    );
  }
}
