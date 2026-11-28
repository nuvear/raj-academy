import "dotenv/config";
import { eq } from "drizzle-orm";
import { users } from "../drizzle/schema";
import { getDb, closeDb } from "../server/db";

async function main() {
  const ownerUid = process.env.OWNER_UID ?? process.env.OWNER_OPEN_ID;
  if (!ownerUid)
    throw new Error(
      "OWNER_UID is not configured. Set it to the verified project owner's Firebase Auth uid; no arbitrary visitor or fabricated user may become admin."
    );
  const args = process.argv.slice(2);
  const index = args.indexOf("--open-id");
  const uidIndex = args.indexOf("--uid");
  const requested =
    (uidIndex >= 0 ? args[uidIndex + 1] : undefined) ??
    (index >= 0 ? args[index + 1] : undefined);
  if (!requested || requested.startsWith("--"))
    throw new Error(
      "Usage: OWNER_UID=<verified-uid> pnpm exec tsx scripts/bootstrap-admin.ts --uid <same-verified-uid>"
    );
  if (requested !== ownerUid)
    throw new Error(
      "The supplied uid does not match OWNER_UID. No role was changed."
    );
  const db = await getDb();
  if (!db) throw new Error("DATABASE_URL is required");
  await db.transaction(async tx => {
    const [user] = await tx
      .select()
      .from(users)
      .where(eq(users.openId, ownerUid))
      .limit(1)
      .for("update");
    if (!user)
      throw new Error(
        "The configured owner has not signed in. Bootstrap only an existing, verified Firebase user; no account was created."
      );
    await tx.update(users).set({ role: "admin" }).where(eq(users.id, user.id));
    console.log(
      `Administrator granted to configured owner user id ${user.id}. No other roles changed.`
    );
  });
}
main()
  .catch(error => {
    console.error(
      error instanceof Error ? error.message : "Admin bootstrap failed"
    );
    process.exitCode = 1;
  })
  .finally(closeDb);
