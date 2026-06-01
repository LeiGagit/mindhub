import { NextResponse } from "next/server";
import { getDefaultUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { categorySchema } from "@/lib/validators";

export async function GET() {
  const user = await getDefaultUser();
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 500 });
  }

  const categories = await db.category.findMany({
    where: { userId: user.id },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(categories);
}

export async function POST(req: Request) {
  const user = await getDefaultUser();
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 500 });
  }

  const body = await req.json();
  const parsed = categorySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  try {
    const category = await db.category.create({
      data: {
        name: parsed.data.name,
        userId: user.id,
      },
    });

    return NextResponse.json(category, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Category already exists" },
      { status: 400 }
    );
  }
}
