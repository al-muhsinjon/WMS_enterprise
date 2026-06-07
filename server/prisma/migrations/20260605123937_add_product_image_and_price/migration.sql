/*
  Warnings:

  - You are about to drop the column `description` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `unitPrice` on the `products` table. All the data in the column will be lost.
  - Added the required column `price` to the `products` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "products" DROP COLUMN "description",
DROP COLUMN "unitPrice",
ADD COLUMN     "image" TEXT,
ADD COLUMN     "price" DECIMAL(10,2) NOT NULL;
