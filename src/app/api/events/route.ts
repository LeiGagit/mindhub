import { NextResponse } from "next/server";
import { getDefaultUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { eventSchema } from "@/lib/validators";

export async function GET() {
  const user = await getDefaultUser();
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 500 });
  }

  const events = await db.event.findMany({
    where: { userId: user.id },
    include: { category: true },
    orderBy: { date: "asc" },
  });

  return NextResponse.json(events);
}

export async function POST(req: Request) {
  const user = await getDefaultUser();
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 500 });
  }

  const body = await req.json();
  const parsed = eventSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const event = await db.event.create({
    data: {
      ...parsed.data,
      date: parsed.data.date ? new Date(parsed.data.date) : null,
      userId: user.id,
    },
    include: { category: true },
  });

  return NextResponse.json(event, { status: 201 });
}
