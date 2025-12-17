import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { AuthModule } from '../src/auth/auth.module';
import { PlaylistsModule } from '../src/playlists/playlists.module';
import { SongsModule } from '../src/songs/songs.module';

describe('App E2E (Mongo + Prisma)', () => {
  let app: INestApplication;
  let mongod: MongoMemoryServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.DATABASE_URL = mongod.getUri();
    const moduleRef = await Test.createTestingModule({
      imports: [AuthModule, SongsModule, PlaylistsModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await mongod.stop();
  });

  it('creates, lists, filters, and adds to playlist', async () => {
    // register admin
    const admin = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'admin@test.com', password: 'password', role: 'admin' })
      .expect(201);
    const token = admin.body.access_token;

    const songPayload = {
      title: 'Adventure',
      artist: 'Madeon',
      duration: 210,
      genre: 'EDM',
    };
    const created = await request(app.getHttpServer())
      .post('/songs')
      .set('Authorization', `Bearer ${token}`)
      .send(songPayload)
      .expect(201);

    const list = await request(app.getHttpServer()).get('/songs').expect(200);
    expect(list.body).toHaveLength(1);

    const filtered = await request(app.getHttpServer()).get('/songs?artist=made').expect(200);
    expect(filtered.body[0].artist).toContain('Madeon');

    const playlist = await request(app.getHttpServer())
      .post('/playlists')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Favorites' })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/playlists/${playlist.body.id}/songs/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(201);

    const playlistDetail = await request(app.getHttpServer())
      .get(`/playlists/${playlist.body.id}`)
      .expect(200);
    expect(playlistDetail.body.songs).toHaveLength(1);
  });
});
