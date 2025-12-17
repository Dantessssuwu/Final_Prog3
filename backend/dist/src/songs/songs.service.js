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
exports.SongsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let SongsService = class SongsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        const data = this.mapCreateDtoToData(dto);
        return this.prisma.song.create({ data });
    }
    async findAll(filters) {
        const where = { active: true };
        if (filters === null || filters === void 0 ? void 0 : filters.artist) {
            where.artist = { contains: filters.artist.trim(), mode: 'insensitive' };
        }
        if (filters === null || filters === void 0 ? void 0 : filters.title) {
            where.title = { contains: filters.title.trim(), mode: 'insensitive' };
        }
        return this.prisma.song.findMany({ where, orderBy: { title: 'asc' } });
    }
    async findOne(id) {
        const song = await this.prisma.song.findFirst({ where: { id, active: true } });
        if (!song)
            throw new common_1.NotFoundException(`Song ${id} not found`);
        return song;
    }
    async update(id, dto) {
        await this.ensureExists(id);
        const data = this.mapUpdateDtoToData(dto);
        return this.prisma.song.update({ where: { id }, data });
    }
    async softDelete(id) {
        await this.ensureExists(id);
        return this.prisma.song.update({ where: { id }, data: { active: false } });
    }
    async ensureExists(id) {
        const exists = await this.prisma.song.findFirst({ where: { id, active: true } });
        if (!exists)
            throw new common_1.NotFoundException(`Song ${id} not found`);
    }
    mapCreateDtoToData(dto) {
        var _a, _b;
        return {
            title: dto.title.trim(),
            artist: dto.artist.trim(),
            album: (_a = dto.album) === null || _a === void 0 ? void 0 : _a.trim(),
            year: dto.year,
            duration: dto.duration,
            genre: dto.genre.trim(),
            releaseDate: dto.releaseDate ? new Date(dto.releaseDate) : undefined,
            releaseTime: dto.releaseTime,
            description: dto.description,
            contactEmail: dto.contactEmail,
            active: (_b = dto.active) !== null && _b !== void 0 ? _b : true,
        };
    }
    mapUpdateDtoToData(dto) {
        var _a;
        const data = {};
        if (dto.title)
            data.title = dto.title.trim();
        if (dto.artist)
            data.artist = dto.artist.trim();
        if (dto.album !== undefined)
            data.album = (_a = dto.album) === null || _a === void 0 ? void 0 : _a.trim();
        if (dto.year !== undefined)
            data.year = dto.year;
        if (dto.duration !== undefined)
            data.duration = dto.duration;
        if (dto.genre)
            data.genre = dto.genre.trim();
        if (dto.releaseDate !== undefined)
            data.releaseDate = dto.releaseDate ? new Date(dto.releaseDate) : null;
        if (dto.releaseTime !== undefined)
            data.releaseTime = dto.releaseTime;
        if (dto.description !== undefined)
            data.description = dto.description;
        if (dto.contactEmail !== undefined)
            data.contactEmail = dto.contactEmail;
        if (dto.active !== undefined)
            data.active = dto.active;
        return data;
    }
};
exports.SongsService = SongsService;
exports.SongsService = SongsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SongsService);
//# sourceMappingURL=songs.service.js.map