import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import { COOKIE_NAME, hashPassword, signSessionToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data registrasi tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan gunakan email lain atau login." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const newUser = await prisma.user.create({
      data: {
        nama: parsed.data.nama,
        email,
        password: passwordHash,
        role: "peminjam",
        program_studi: parsed.data.program_studi,
        no_hp: parsed.data.no_hp,
      },
    });

    const payload = {
      id_user: newUser.id_user,
      nama: newUser.nama,
      email: newUser.email,
      role: newUser.role,
      program_studi: newUser.program_studi,
    };

    const token = await signSessionToken(payload);
    const response = NextResponse.json({ user: payload }, { status: 201 });
    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server saat registrasi." },
      { status: 500 }
    );
  }
}
