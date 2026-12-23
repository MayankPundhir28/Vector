-- AlterTable
ALTER TABLE "Plan" ADD COLUMN     "dailyMinutes" INTEGER NOT NULL DEFAULT 120,
ADD COLUMN     "goal" TEXT;

-- CreateIndex
CREATE INDEX "Plan_userId_idx" ON "Plan"("userId");

-- CreateIndex
CREATE INDEX "Subject_planId_idx" ON "Subject"("planId");

-- CreateIndex
CREATE INDEX "Topic_subjectId_idx" ON "Topic"("subjectId");

-- CreateIndex
CREATE INDEX "StudySession_topicId_scheduledAt_idx" ON "StudySession"("topicId", "scheduledAt");
