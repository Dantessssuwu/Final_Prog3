import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SongsService } from '../songs/songs.service';
import { CreatePlaylistDto } from './dto/create-playlist.dto';
import { UpdatePlaylistDto } from './dto/update-playlist.dto';
export declare class PlaylistsService {
    private readonly prisma;
    private readonly songsService;
    constructor(prisma: PrismaService, songsService: SongsService);
    create(dto: CreatePlaylistDto): Prisma.Prisma__PlaylistClient<{
        id: string;
        name: string;
        description: string | null;
        songIds: string[];
        createdAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    findAll(): Promise<{
        songs: {
            id: string;
            description: string | null;
            createdAt: Date;
            title: string;
            artist: string;
            album: string | null;
            year: number | null;
            duration: number;
            releaseDate: Date | null;
            releaseTime: string | null;
            contactEmail: string | null;
            genre: string | null;
            active: boolean;
            updatedAt: Date;
        }[];
        id: string;
        name: string;
        description: string | null;
        songIds: string[];
        createdAt: Date;
    }[]>;
    findOne(id: string): Promise<{
        songs: {
            id: string;
            description: string | null;
            createdAt: Date;
            title: string;
            artist: string;
            album: string | null;
            year: number | null;
            duration: number;
            releaseDate: Date | null;
            releaseTime: string | null;
            contactEmail: string | null;
            genre: string | null;
            active: boolean;
            updatedAt: Date;
        }[];
        id: string;
        name: string;
        description: string | null;
        songIds: string[];
        createdAt: Date;
    }>;
    update(id: string, dto: UpdatePlaylistDto): Promise<{
        id: string;
        name: string;
        description: string | null;
        songIds: string[];
        createdAt: Date;
    }>;
    addSong(playlistId: string, songId: string): Promise<{
        id: string;
        name: string;
        description: string | null;
        songIds: string[];
        createdAt: Date;
    }>;
    removeSong(playlistId: string, songId: string): Promise<{
        id: string;
        name: string;
        description: string | null;
        songIds: string[];
        createdAt: Date;
    }>;
    delete(id: string): Promise<{
        id: string;
        name: string;
        description: string | null;
        songIds: string[];
        createdAt: Date;
    }>;
    private ensureExists;
}
