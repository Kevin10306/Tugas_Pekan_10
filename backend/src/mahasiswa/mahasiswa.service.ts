import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import type { Mahasiswa as BarisMahasiswa } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateMahasiswaDto } from './dto/create-mahasiswa.dto.js';
import { UpdateMahasiswaDto } from './dto/update-mahasiswa.dto.js';
import { Mahasiswa } from './entities/mahasiswa.entity.js';

const hariIni = () => new Date().toISOString().slice(0, 10);

// "2026-12-08" -> Date untuk kolom DATE
const keDate = (tanggal: string) => {
  const hasil = new Date(tanggal.slice(0, 10));
  if (Number.isNaN(hasil.getTime())) {
    throw new BadRequestException('tanggal harus format YYYY-MM-DD');
  }
  return hasil;
};

// Bentuk respons sama seperti Pekan 9
const keRespons = (m: BarisMahasiswa): Mahasiswa => ({
  ...m,
  tanggal: m.tanggal.toISOString().slice(0, 10),
  keterangan: m.keterangan ?? undefined,
});

@Injectable()
export class MahasiswaService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMahasiswaDto): Promise<Mahasiswa> {
    const tanggal = keDate(dto.tanggal ?? hariIni());
    try {
      const baru = await this.prisma.mahasiswa.create({ data: { ...dto, tanggal } });
      return keRespons(baru);
    } catch (e) {
      this.tanganiDuplikat(e);
    }
  }

  async findAll(): Promise<Mahasiswa[]> {
    const semua = await this.prisma.mahasiswa.findMany({ orderBy: { id: 'asc' } });
    return semua.map(keRespons);
  }

  async findOne(id: number): Promise<Mahasiswa> {
    const mhs = await this.prisma.mahasiswa.findUnique({ where: { id } });
    if (!mhs) {
      throw new NotFoundException(`Mahasiswa dengan id ${id} tidak ditemukan`);
    }
    return keRespons(mhs);
  }

  async update(id: number, dto: UpdateMahasiswaDto): Promise<Mahasiswa> {
    await this.findOne(id);
    const tanggal = dto.tanggal ? keDate(dto.tanggal) : undefined;
    try {
      const hasil = await this.prisma.mahasiswa.update({
        where: { id },
        data: { ...dto, tanggal },
      });
      return keRespons(hasil);
    } catch (e) {
      this.tanganiDuplikat(e);
    }
  }

  async remove(id: number): Promise<{ message: string }> {
    const mhs = await this.findOne(id);
    await this.prisma.mahasiswa.delete({ where: { id } });
    return { message: `Data ${mhs.nama} berhasil dihapus` };
  }

  // Query lanjutan: filter (where) + hitung jumlah per status
  async statistik(kelas?: string) {
    const where = kelas ? { kelas } : {};
    const [total, perStatus] = await Promise.all([
      this.prisma.mahasiswa.count({ where }),
      this.prisma.mahasiswa.groupBy({ by: ['status'], where, _count: { _all: true } }),
    ]);
    return {
      kelas: kelas ?? 'semua',
      total,
      perStatus: Object.fromEntries(perStatus.map((s) => [s.status, s._count._all])),
    };
  }

  // P2002 = melanggar @@unique([nim, tanggal])
  private tanganiDuplikat(e: unknown): never {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      throw new ConflictException('Presensi NIM tersebut pada tanggal ini sudah tercatat');
    }
    throw e;
  }
}
