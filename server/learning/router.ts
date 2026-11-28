import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { courseDocumentSchema, idSchema } from "./validation";
import { learningRepository } from "./repository";
import { LearningService } from "./service";
const service = async () => new LearningService(await learningRepository());
const numberId = z.number().int().positive();
const courseId = z.object({ courseId: numberId }).strict();
const lessonInput = courseId.extend({ lessonId: idSchema });
const teacherId = z.object({ id: numberId }).strict();
const revisionInput = teacherId.extend({
  revision: z.number().int().positive(),
});
export const learningRouter = router({
  catalog: publicProcedure.query(async () => (await service()).catalog()),
  course: publicProcedure
    .input(z.object({ slug: z.string().min(1).max(180) }).strict())
    .query(async ({ input }) => (await service()).course(input.slug)),
  progress: protectedProcedure
    .input(courseId)
    .query(async ({ ctx, input }) =>
      (await service()).progress(ctx.user.id, input.courseId)
    ),
  enroll: protectedProcedure
    .input(courseId)
    .mutation(async ({ ctx, input }) =>
      (await service()).enroll(ctx.user.id, input.courseId)
    ),
  resume: protectedProcedure
    .input(lessonInput)
    .mutation(async ({ ctx, input }) =>
      (await service()).resume(ctx.user.id, input.courseId, input.lessonId)
    ),
  complete: protectedProcedure
    .input(
      lessonInput.extend({
        mediaPercent: z.number().min(0).max(100).optional(),
      })
    )
    .mutation(async ({ ctx, input }) =>
      (await service()).complete(
        ctx.user.id,
        input.courseId,
        input.lessonId,
        input.mediaPercent
      )
    ),
  projects: protectedProcedure
    .input(courseId)
    .query(async ({ ctx, input }) =>
      (await service()).projects(ctx.user.id, input.courseId)
    ),
  saveProject: protectedProcedure
    .input(
      lessonInput.extend({
        response: z.string().max(50000),
        submit: z.boolean(),
      })
    )
    .mutation(async ({ ctx, input }) =>
      (await service()).saveProject(ctx.user.id, input)
    ),
  download: protectedProcedure
    .input(courseId.extend({ resourceId: idSchema }))
    .query(async ({ ctx, input }) =>
      (await service()).download(ctx.user.id, input.courseId, input.resourceId)
    ),
});
export const profileRouter = router({
  get: protectedProcedure.query(async ({ ctx }) =>
    (await service()).profile(ctx.user.id)
  ),
  update: protectedProcedure
    .input(
      z
        .object({
          name: z.string().trim().min(1).max(200),
          goal: z.string().trim().min(1).max(2000),
        })
        .strict()
    )
    .mutation(async ({ ctx, input }) =>
      (await service()).updateProfile(ctx.user.id, input.name, input.goal)
    ),
});
export const teacherRouter = router({
  list: protectedProcedure.query(async ({ ctx }) =>
    (await service()).teacherList(ctx.user.id)
  ),
  get: protectedProcedure
    .input(teacherId)
    .query(async ({ ctx, input }) =>
      (await service()).teacherGet(ctx.user.id, input.id)
    ),
  create: protectedProcedure
    .input(z.object({ title: z.string().trim().min(1).max(250) }).strict())
    .mutation(async ({ ctx, input }) =>
      (await service()).teacherCreate(ctx.user.id, input.title)
    ),
  save: protectedProcedure
    .input(revisionInput.extend({ document: courseDocumentSchema }))
    .mutation(async ({ ctx, input }) =>
      (await service()).teacherSave(
        ctx.user.id,
        input.id,
        input.revision,
        input.document
      )
    ),
  publish: protectedProcedure
    .input(revisionInput)
    .mutation(async ({ ctx, input }) =>
      (await service()).teacherPublish(ctx.user.id, input.id, input.revision)
    ),
  unpublish: protectedProcedure
    .input(revisionInput)
    .mutation(async ({ ctx, input }) =>
      (await service()).teacherUnpublish(ctx.user.id, input.id, input.revision)
    ),
  report: protectedProcedure
    .input(teacherId)
    .query(async ({ ctx, input }) =>
      (await service()).report(ctx.user.id, input.id)
    ),
  submissions: protectedProcedure
    .input(teacherId)
    .query(async ({ ctx, input }) =>
      (await service()).submissions(ctx.user.id, input.id)
    ),
  review: protectedProcedure
    .input(
      z
        .object({
          submissionId: numberId,
          feedback: z.string().trim().min(1).max(30000),
        })
        .strict()
    )
    .mutation(async ({ ctx, input }) =>
      (await service()).review(ctx.user.id, input.submissionId, input.feedback)
    ),
  upload: protectedProcedure
    .input(
      z
        .object({
          fileName: z.string().min(1).max(255),
          contentType: z.string().min(1).max(100),
          base64: z.string().max(16 * 1024 * 1024),
        })
        .strict()
    )
    .mutation(async ({ ctx, input }) =>
      (await service()).teacherUpload(ctx.user.id, input)
    ),
});
export const adminRouter = router({
  users: protectedProcedure.query(async ({ ctx }) =>
    (await service()).adminUsers(ctx.user.id)
  ),
  setRole: protectedProcedure
    .input(
      z
        .object({
          userId: numberId,
          role: z.enum(["user", "teacher", "admin"]),
        })
        .strict()
    )
    .mutation(async ({ ctx, input }) =>
      (await service()).setRole(ctx.user.id, input.userId, input.role)
    ),
});
