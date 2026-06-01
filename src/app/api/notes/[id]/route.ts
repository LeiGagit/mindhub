import { NextResponse } from "next/server";
import { getDefaultUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { noteSchema } from "@/lib/validators";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getDefaultUser();
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 500 });
  }

  const { id } = await params;
  const note = await db.note.findFirst({
    where: { id, userId: user.id },
    include: { category: true },
  });

  if (!note) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  return NextResponse.json(note);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getDefaultUser();
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 500 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = noteSchema.partial().safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  await db.note.updateMany({
    where: { id, userId: user.id },
    data: parsed.data,
  });

  const updated = await db.note.findUnique({
    where: { id },
    include: { category: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getDefaultUser();
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 500 });
  }

  const { id } = await params;
  const result = await db.note.deleteMany({
    where: { id, userId: user.id },
  });

  if (result.count === 0) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "Note deleted" });
}
