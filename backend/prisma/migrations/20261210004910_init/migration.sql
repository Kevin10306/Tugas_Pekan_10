-- CreateEnum
CREATE TYPE "StatusPresensi" AS ENUM ('Hadir', 'Izin', 'Sakit', 'Alpa');

-- CreateTable
CREATE TABLE "Mahasiswa" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "nim" TEXT NOT NULL,
    "kelas" TEXT NOT NULL,
    "status" "StatusPresensi" NOT NULL,
    "tanggal" DATE NOT NULL,
    "keterangan" VARCHAR(200),

    CONSTRAINT "Mahasiswa_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Mahasiswa_nim_tanggal_key" ON "Mahasiswa"("nim", "tanggal");
