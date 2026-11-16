/*
  Warnings:

  - You are about to drop the column `lastUpdate` on the `Post` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Post"
RENAME COLUMN "lastUpdate" TO "lastInternalUpdate";

ALTER TABLE "Post"
ADD COLUMN     "lastPublicUpdate" TIMESTAMP(3),
ADD COLUMN     "publishedDate" TIMESTAMP(3);
