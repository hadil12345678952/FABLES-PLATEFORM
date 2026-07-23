import { seedDatabase } from "@/db/seed";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    await seedDatabase();
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
