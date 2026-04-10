-- CreateTable
CREATE TABLE "cat_images" (
    "id" TEXT NOT NULL,
    "tags" TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "url" TEXT NOT NULL,
    "mimetype" TEXT NOT NULL,

    CONSTRAINT "cat_images_pkey" PRIMARY KEY ("id")
);
