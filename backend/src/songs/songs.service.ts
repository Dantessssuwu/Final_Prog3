import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSongDto } from './dto/create-song.dto';
import { UpdateSongDto } from './dto/update-song.dto';

@Injectable()
export class SongsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSongDto) {
    const data = this.mapCreateDtoToData(dto);
    return this.prisma.song.create({ data });
  }

  async findAll(filters?: { artist?: string; title?: string }) {
    const where: Prisma.SongWhereInput = { active: true };
    if (filters?.artist) {
      where.artist = { contains: filters.artist.trim(), mode: 'insensitive' };
    }
    if (filters?.title) {
      where.title = { contains: filters.title.trim(), mode: 'insensitive' };
    }
    return this.prisma.song.findMany({ where, orderBy: { title: 'asc' } });
  }

  async findOne(id: string) {
    const song = await this.prisma.song.findFirst({ where: { id, active: true } });
    if (!song) throw new NotFoundException(`Song ${id} not found`);
    return song;
  }

  async update(id: string, dto: UpdateSongDto) {
    await this.ensureExists(id);
    const data = this.mapUpdateDtoToData(dto);
    return this.prisma.song.update({ where: { id }, data });
  }

  async softDelete(id: string) {
    await this.ensureExists(id);
    return this.prisma.song.update({ where: { id }, data: { active: false } });
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.song.findFirst({ where: { id, active: true } });
    if (!exists) throw new NotFoundException(`Song ${id} not found`);
  }

  private mapCreateDtoToData(dto: CreateSongDto): Prisma.SongCreateInput {
    return {
      title: dto.title.trim(),
      artist: dto.artist.trim(),
      album: dto.album?.trim(),
      year: dto.year,
      duration: dto.duration,
      genre: dto.genre.trim(),
      releaseDate: dto.releaseDate ? new Date(dto.releaseDate) : undefined,
      releaseTime: dto.releaseTime,
      description: dto.description,
      contactEmail: dto.contactEmail,
      active: dto.active ?? true,
    };
  }

  private mapUpdateDtoToData(dto: UpdateSongDto): Prisma.SongUpdateInput {
    const data: Prisma.SongUpdateInput = {};
    if (dto.title) data.title = dto.title.trim();
    if (dto.artist) data.artist = dto.artist.trim();
    if (dto.album !== undefined) data.album = dto.album?.trim();
    if (dto.year !== undefined) data.year = dto.year;
    if (dto.duration !== undefined) data.duration = dto.duration;
    if (dto.genre) data.genre = dto.genre.trim();
    if (dto.releaseDate !== undefined) data.releaseDate = dto.releaseDate ? new Date(dto.releaseDate) : null;
    if (dto.releaseTime !== undefined) data.releaseTime = dto.releaseTime;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.contactEmail !== undefined) data.contactEmail = dto.contactEmail;
    if (dto.active !== undefined) data.active = dto.active;
    return data;
  }
}
