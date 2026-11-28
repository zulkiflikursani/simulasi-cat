-- AlterTable
ALTER TABLE `QuestionVersion`
  ADD COLUMN `fast_track` JSON NULL,
  ADD COLUMN `option_rationales` JSON NULL;
