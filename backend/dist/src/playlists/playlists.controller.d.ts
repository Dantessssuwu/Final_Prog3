import { CreatePlaylistDto } from './dto/create-playlist.dto';
import { UpdatePlaylistDto } from './dto/update-playlist.dto';
import { PlaylistsService } from './playlists.service';
export declare class PlaylistsController {
    private readonly playlistsService;
    constructor(playlistsService: PlaylistsService);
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
    create(dto: CreatePlaylistDto): import(".prisma/client").Prisma.Prisma__PlaylistClient<{
        id: string;
        name: string;
        description: string | null;
        songIds: string[];
        createdAt: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    update(id: string, dto: UpdatePlaylistDto): Promise<{
        id: string;
        name: string;
        description: string | null;
        songIds: string[];
        createdAt: Date;
    }>;
    addSong(id: string, songId: string): Promise<{
        id: string;
        name: string;
        description: string | null;
        songIds: string[];
        createdAt: Date;
    }>;
    removeSong(id: string, songId: string): Promise<{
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
}
