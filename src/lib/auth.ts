import { db } from "@/lib/db";

export async function getDefaultUser() {
  const user = await db.user.findFirst({
    where: { email: "demo@mindhub.dev" },
    select: { id: true, name: true, email: true },
  });
  return user;
}
