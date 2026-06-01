import { NextResponse } from "next/server";
import { getDefaultUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { summarizeUrl } from "@/lib/ai";

export async function POST(req: Request) {
  const user = await getDefaultUser();
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 500 });
  }

  const { linkId } = await req.json();

  const link = await db.link.findFirst({
    where: { id: linkId, userId: user.id },
  });

  if (!link) {
    return NextResponse.json({ error: "Link not found" }, { status: 404 });
  }

  const result = await summarizeUrl(link.url, link.title);

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  await db.link.update({
    where: { id: linkId },
    data: { aiSummary: result.summary },
  });

  return NextResponse.json({ summary: result.summary });
}
