import { NextResponse } from "next/server";
import { getDefaultUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { linkSchema } from "@/lib/validators";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getDefaultUser();
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 500 });
  }

  const { id } = await params;
  const link = await db.link.findFirst({
    where: { id, userId: user.id },
    include: { category: true },
  });

  if (!link) {
    return NextResponse.json({ error: "Link not found" }, { status: 404 });
  }

  return NextResponse.json(link);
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
  const parsed = linkSchema.partial().safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const link = await db.link.updateMany({
    where: { id, userId: user.id },
    data: parsed.data,
  });

  if (link.count === 0) {
    return NextResponse.json({ error: "Link not found" }, { status: 404 });
  }

  const updated = await db.link.findUnique({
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
  const result = await db.link.deleteMany({
    where: { id, userId: user.id },
  });

  if (result.count === 0) {
    return NextResponse.json({ error: "Link not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "Link deleted" });
}
