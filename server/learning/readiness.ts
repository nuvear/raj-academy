import { sql } from "drizzle-orm";
import { getDb } from "../db";
export async function learningReady(): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) return false;
    await db.execute(
      sql`SELECT c.id FROM courses c LEFT JOIN enrollments e ON e.courseId=c.id LEFT JOIN lesson_completions lc ON lc.courseId=c.id LEFT JOIN project_responses p ON p.courseId=c.id LEFT JOIN project_response_revisions pr ON pr.submissionId=p.id LEFT JOIN learning_uploads u ON u.ownerId=c.ownerId LEFT JOIN learning_profiles lp ON lp.userId=c.ownerId LEFT JOIN course_asset_grants ag ON ag.courseId=c.id LEFT JOIN learning_seed_versions sv ON 1=0 LIMIT 1`
    );
    return true;
  } catch {
    return false;
  }
}
