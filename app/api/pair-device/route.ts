import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pairDeviceSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = pairDeviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid serial number" },
        { status: 400 }
      );
    }

    // Look up the serial in our pre-loaded pool of 500 valid devices —
    // this is what actually checks "is this a real serial we shipped",
    // not just "does it look the right shape".
    const device = await prisma.device.findUnique({
      where: { serial: parsed.data.serial },
    });

    if (!device) {
      // Serial simply isn't in our list of 500 valid devices at all.
      return NextResponse.json(
        { error: "This serial number isn't recognized. Please check the number on your device." },
        { status: 404 }
      );
    }

    if (device.isPaired) {
      // Serial exists, but someone already paired it (maybe this same
      // user re-entering it, or someone else's typo hitting a real serial).
      return NextResponse.json(
        { error: "This device is already paired to an account." },
        { status: 409 }
      );
    }

    const updated = await prisma.device.update({
      where: { serial: parsed.data.serial },
      data: {
        isPaired: true,
        pairedAt: new Date(),
        userId: (session.user as any).id,
      },
    });

    return NextResponse.json({ device: updated });
  } catch (err) {
    console.error("Device pairing failed:", err);
    return NextResponse.json(
      { error: "Could not pair device. Please check the server terminal for details." },
      { status: 500 }
    );
  }
}
