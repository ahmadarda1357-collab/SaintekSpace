import { NextResponse } from "next/server";
import path from "node:path";
import fs from "node:fs/promises";
import { requireAuth } from "@/lib/api-auth";
import { validateUploadFileMeta } from "@/lib/validations";

export async function POST(request: Request) {
  const { errorResponse } = await requireAuth(["peminjam", "admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "File lampiran wajib disertakan." },
        { status: 400 }
      );
    }

    const validation = validateUploadFileMeta(file.name, file.size);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });

    const safeBaseName = file.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 40);
    const fileName = `${Date.now()}-${safeBaseName || "surat"}${validation.extension}`;
    const fullPath = path.join(uploadDir, fileName);

    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(fullPath, Buffer.from(arrayBuffer));

    return NextResponse.json(
      {
        path: `/uploads/${fileName}`,
        fileName,
        size: file.size,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah lampiran surat." },
      { status: 500 }
    );
  }
}
