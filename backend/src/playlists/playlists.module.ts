import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SongsModule } from '../songs/songs.module';
import { PlaylistsController } from './playlists.controller';
import { PlaylistsService } from './playlists.service';

@Module({
  imports: [SongsModule],
  controllers: [PlaylistsController],
  providers: [PlaylistsService, PrismaService],
})
export class PlaylistsModule {}
