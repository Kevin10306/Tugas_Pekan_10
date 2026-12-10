import { Module } from '@nestjs/common';
import { MahasiswaService } from './mahasiswa.service.js';
import { MahasiswaController } from './mahasiswa.controller.js';
import { StatistikController } from './statistik.controller.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Module({
  controllers: [MahasiswaController, StatistikController],
  providers: [MahasiswaService, PrismaService],
})
export class MahasiswaModule {}
