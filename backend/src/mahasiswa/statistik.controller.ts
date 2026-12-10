import { Controller, Get, Query } from '@nestjs/common';
import { MahasiswaService } from './mahasiswa.service.js';

@Controller('statistik')
export class StatistikController {
  constructor(private readonly mahasiswaService: MahasiswaService) {}

  // GET /statistik atau /statistik?kelas=TI-3A
  @Get()
  statistik(@Query('kelas') kelas?: string) {
    return this.mahasiswaService.statistik(kelas);
  }
}
