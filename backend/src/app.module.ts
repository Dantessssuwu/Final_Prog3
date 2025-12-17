import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { PlaylistsModule } from './playlists/playlists.module';
import { SongsModule } from './songs/songs.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [AuthModule, SongsModule, PlaylistsModule, UsersModule],
})
export class AppModule {}
