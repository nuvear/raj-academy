import "dotenv/config";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { and, eq } from "drizzle-orm";
import {
  courses,
  courseAssetGrants,
  seedVersions,
  users,
} from "../drizzle/schema";
import { getDb, closeDb } from "../server/db";
import { buildDemoDocument } from "../server/learning/demo";
import { validatePublish } from "../server/learning/validation";
import { storagePut } from "../server/storage";

const VERSION = "data-decision-making-original-demo-v1";
const GRANT_VERSION = `${VERSION}-asset-grants-v1`;
const SLUG = "data-decision-making";
async function main() {
  const db = await getDb();
  if (!db) throw new Error("DATABASE_URL is required");
  await db.transaction(async tx => {
    const [existingVersion] = await tx
      .select()
      .from(seedVersions)
      .where(eq(seedVersions.version, VERSION))
      .limit(1)
      .for("update");
    if (existingVersion) {
      const [grantedVersion] = await tx
        .select()
        .from(seedVersions)
        .where(eq(seedVersions.version, GRANT_VERSION))
        .limit(1)
        .for("update");
      if (grantedVersion) {
        console.log(
          `Seed ${VERSION} and asset-grant upgrade already recorded; preserved all course edits.`
        );
        return;
      }
      const [existing] = await tx
        .select()
        .from(courses)
        .where(eq(courses.slug, SLUG))
        .limit(1)
        .for("update");
      if (existing?.publishedDocument?.demo) {
        let grants = 0;
        for (const resource of existing.publishedDocument.resources) {
          // Trusted one-time seed upgrade accepts only the original seed's bounded
          // namespace and known workbook names; never arbitrary existing-course keys.
          const key = resource.objectKey;
          const suffix = key?.slice(`learning/demo/${VERSION}/`.length);
          if (
            !key?.startsWith(`learning/demo/${VERSION}/`) ||
            !suffix ||
            !/^(?:course-guide|decision-brief|evidence-and-options|commit-and-review)_[a-f0-9]{8}\.md$|^decision-workbook_[a-f0-9]{8}\.zip$/.test(
              suffix
            ) ||
            !resource.url.includes(`/media/${key}`) &&
            !resource.url.includes(`/manus-storage/${key}`)
          )
            continue;
          await tx
            .insert(courseAssetGrants)
            .values({ courseId: existing.id, objectKey: key, source: "seed" })
            .onDuplicateKeyUpdate({ set: { objectKey: key } });
          grants++;
        }
        console.log(
          `Confirmed ${grants} bounded original-demo asset grants; no course content or revisions changed.`
        );
      }
      await tx.insert(seedVersions).values({ version: GRANT_VERSION });
      console.log(
        `Seed ${VERSION} already recorded; preserved all course edits.`
      );
      return;
    }
    const [existingCourse] = await tx
      .select()
      .from(courses)
      .where(eq(courses.slug, SLUG))
      .limit(1)
      .for("update");
    if (existingCourse) {
      console.log(
        `Course ${SLUG} already exists; left it untouched and recorded seed version.`
      );
      await tx.insert(seedVersions).values({ version: VERSION });
      return;
    }
    let ownerId: number | null = null;
    const ownerUid = process.env.OWNER_UID ?? process.env.OWNER_OPEN_ID;
    if (ownerUid) {
      const [owner] = await tx
        .select()
        .from(users)
        .where(and(eq(users.openId, ownerUid), eq(users.role, "admin")))
        .limit(1);
      ownerId = owner?.id ?? null;
    }
    const document = buildDemoDocument();
    const resources = [
      {
        id: "course-guide",
        title: "Course guide",
        fileName: "course-guide.md",
        contentType: "text/markdown",
        description:
          "An original course guide and decision journal; available after enrollment.",
      },
      {
        id: "decision-workbook",
        title: "Complete decision workbook",
        fileName: "decision-workbook.zip",
        contentType: "application/zip",
        description: "Four original worksheets packaged as a ZIP.",
        requiredLessonId: "m1-project",
      },
      {
        id: "decision-brief",
        title: "Decision brief toolkit",
        fileName: "decision-brief.md",
        contentType: "text/markdown",
        description: "A practical authority, constraints and stakes worksheet.",
        requiredLessonId: "m1-project",
      },
      {
        id: "evidence-options",
        title: "Evidence and options toolkit",
        fileName: "evidence-and-options.md",
        contentType: "text/markdown",
        description:
          "Evidence ledger, option portfolio and sensitivity worksheets.",
        requiredLessonId: "m5-project",
      },
      {
        id: "commit-review",
        title: "Commitment and review toolkit",
        fileName: "commit-and-review.md",
        contentType: "text/markdown",
        description: "Owned actions, guardrails and a fair review worksheet.",
        requiredLessonId: "m7-project",
      },
    ];
    for (const item of resources) {
      const bytes = await readFile(
        fileURLToPath(
          new URL(
            `../client/public/resources/${item.fileName}`,
            import.meta.url
          )
        )
      );
      const uploaded = await storagePut(
        `learning/demo/${VERSION}/${item.fileName}`,
        bytes,
        item.contentType
      );
      const { contentType: _contentType, ...metadata } = item;
      document.resources.push({
        ...metadata,
        url: uploaded.url,
        objectKey: uploaded.key,
      });
    }
    validatePublish(document);
    const inserted = await tx
      .insert(courses)
      .values({
        slug: SLUG,
        ownerId,
        status: "published",
        revision: 1,
        draftDocument: document,
        publishedDocument: structuredClone(document),
        publishedRevision: 1,
      })
      .$returningId();
    for (const resource of document.resources)
      await tx
        .insert(courseAssetGrants)
        .values({
          courseId: inserted[0].id,
          objectKey: resource.objectKey!,
          source: "seed",
        });
    await tx.insert(seedVersions).values({ version: VERSION });
    await tx.insert(seedVersions).values({ version: GRANT_VERSION });
    console.log(
      `Seeded ${SLUG}: 8 modules, 40 original lessons, 5 durable downloadable resources, demo=true, owner=${ownerId ?? "unassigned (admin editing supported)"}.`
    );
  });
}
main()
  .catch(error => {
    console.error(error instanceof Error ? error.message : "Demo seed failed");
    process.exitCode = 1;
  })
  .finally(closeDb);
