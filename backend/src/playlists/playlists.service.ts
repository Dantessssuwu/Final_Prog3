import { Injectable, NotFoundException } from '@nestjs/common';
import { Playlist, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SongsService } from '../songs/songs.service';
import { CreatePlaylistDto } from './dto/create-playlist.dto';
import { UpdatePlaylistDto } from './dto/update-playlist.dto';

@Injectable()
export class PlaylistsService {
  constructor(private readonly prisma: PrismaService, private readonly songsService: SongsService) {}

  create(dto: CreatePlaylistDto) {
    return this.prisma.playlist.create({ data: { name: dto.name, description: dto.description, songIds: [] } });
  }

  async findAll() {
    const playlists = await this.prisma.playlist.findMany({ orderBy: { name: 'asc' } });
    return Promise.all(
      playlists.map(async (pl) => ({
        ...pl,
        songs: await this.prisma.song.findMany({ where: { id: { in: pl.songIds }, active: true } }),
      })),
    );
  }

  async findOne(id: string) {
    const playlist = await this.prisma.playlist.findUnique({ where: { id } });
    if (!playlist) throw new NotFoundException(`Playlist ${id} not found`);
    const songs = await this.prisma.song.findMany({ where: { id: { in: playlist.songIds }, active: true } });
    return { ...playlist, songs };
  }

  async update(id: string, dto: UpdatePlaylistDto) {
    await this.ensureExists(id);
    return this.prisma.playlist.update({ where: { id }, data: dto });
  }

  async addSong(playlistId: string, songId: string) {
    await this.songsService.findOne(songId);
    const playlist = await this.ensureExists(playlistId);
    const songIds = Array.from(new Set([...(playlist.songIds || []), songId]));
    return this.prisma.playlist.update({ where: { id: playlistId }, data: { songIds } });
  }

  async removeSong(playlistId: string, songId: string) {
    const playlist = await this.ensureExists(playlistId);
    const songIds = (playlist.songIds || []).filter((id) => id !== songId);
    return this.prisma.playlist.update({ where: { id: playlistId }, data: { songIds } });
  }

  async delete(id: string) {
    await this.ensureExists(id);
    return this.prisma.playlist.delete({ where: { id } });
  }

  private ensureExists(id: string) {
    return this.prisma.playlist.findUnique({ where: { id } }).then((pl) => {
      if (!pl) throw new NotFoundException(`Playlist ${id} not found`);
      return pl;
    });
  }
}
