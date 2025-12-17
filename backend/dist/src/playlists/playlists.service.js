"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlaylistsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const songs_service_1 = require("../songs/songs.service");
let PlaylistsService = class PlaylistsService {
    constructor(prisma, songsService) {
        this.prisma = prisma;
        this.songsService = songsService;
    }
    create(dto) {
        return this.prisma.playlist.create({ data: { name: dto.name, description: dto.description, songIds: [] } });
    }
    async findAll() {
        const playlists = await this.prisma.playlist.findMany({ orderBy: { name: 'asc' } });
        return Promise.all(playlists.map(async (pl) => (Object.assign(Object.assign({}, pl), { songs: await this.prisma.song.findMany({ where: { id: { in: pl.songIds }, active: true } }) }))));
    }
    async findOne(id) {
        const playlist = await this.prisma.playlist.findUnique({ where: { id } });
        if (!playlist)
            throw new common_1.NotFoundException(`Playlist ${id} not found`);
        const songs = await this.prisma.song.findMany({ where: { id: { in: playlist.songIds }, active: true } });
        return Object.assign(Object.assign({}, playlist), { songs });
    }
    async update(id, dto) {
        await this.ensureExists(id);
        return this.prisma.playlist.update({ where: { id }, data: dto });
    }
    async addSong(playlistId, songId) {
        await this.songsService.findOne(songId);
        const playlist = await this.ensureExists(playlistId);
        const songIds = Array.from(new Set([...(playlist.songIds || []), songId]));
        return this.prisma.playlist.update({ where: { id: playlistId }, data: { songIds } });
    }
    async removeSong(playlistId, songId) {
        const playlist = await this.ensureExists(playlistId);
        const songIds = (playlist.songIds || []).filter((id) => id !== songId);
        return this.prisma.playlist.update({ where: { id: playlistId }, data: { songIds } });
    }
    async delete(id) {
        await this.ensureExists(id);
        return this.prisma.playlist.delete({ where: { id } });
    }
    ensureExists(id) {
        return this.prisma.playlist.findUnique({ where: { id } }).then((pl) => {
            if (!pl)
                throw new common_1.NotFoundException(`Playlist ${id} not found`);
            return pl;
        });
    }
};
exports.PlaylistsService = PlaylistsService;
exports.PlaylistsService = PlaylistsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, songs_service_1.SongsService])
], PlaylistsService);
//# sourceMappingURL=playlists.service.js.map