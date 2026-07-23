import { NextResponse } from "next/server";
import { requireSession, genId } from "@/lib/auth";
import { withDb } from "@/lib/api-wrapper";
import { db } from "@/db";
import { uploads } from "@/db/schema";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(req: Request) {
  return withDb(async () => {
    const user = await requireSession(["teacher"]);
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "Aucun fichier" }, { status: 400 });
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Seules les images sont acceptées" }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "Fichier trop volumineux (max 5MB)" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = join(process.cwd(), "public", "uploads", user.id);
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    const ext = file.name.split(".").pop() || "jpg";
    const fileName = `${genId()}.${ext}`;
    const filePath = join(uploadDir, fileName);
    await writeFile(filePath, buffer);

    const url = `/uploads/${user.id}/${fileName}`;

    await db.insert(uploads).values({
      id: genId(),
      userId: user.id,
      entityType: "fable",
      entityId: "pending",
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      url,
    });

    return NextResponse.json({ url, fileName });
  });
}
