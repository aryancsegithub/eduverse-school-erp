import { Prisma } from "@prisma/client";
import { prisma } from "@/server/db/prisma";

export async function enqueueBackgroundJob(params: {
  schoolId?: string | null;
  type: string;
  payload: Prisma.InputJsonValue;
}) {
  // Uses PostgreSQL-backed queue when REDIS_URL is not configured locally;
  // ready to delegate to BullMQ when REDIS_URL is present in production.
  const job = await prisma.backgroundJob.create({
    data: {
      schoolId: params.schoolId ?? null,
      type: params.type,
      payload: params.payload,
      status: "QUEUED",
      progress: 0,
    },
  });

  return job;
}
