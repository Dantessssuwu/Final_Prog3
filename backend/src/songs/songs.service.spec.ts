import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { SongsService } from './songs.service';

describe('SongsService filtering (Prisma)', () => {
  let service: SongsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        SongsService,
        {
          provide: PrismaService,
          useValue: {
            song: {
              findMany: jest.fn(),
              findFirst: jest.fn(),
              update: jest.fn(),
              create: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = moduleRef.get<SongsService>(SongsService);
    prisma = moduleRef.get<PrismaService>(PrismaService);
  });

  it('filters by title and excludes inactive', async () => {
    (prisma.song.findMany as jest.Mock).mockResolvedValue([{ title: 'Hello', active: true }]);
    const results = await service.findAll({ title: 'Hell' });
    expect(prisma.song.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ title: expect.anything(), active: true }),
      }),
    );
    expect(results[0].title).toBe('Hello');
  });

  it('filters by artist name', async () => {
    (prisma.song.findMany as jest.Mock).mockResolvedValue([{ artist: 'Coldplay', active: true }]);
    const results = await service.findAll({ artist: 'cold' });
    expect(prisma.song.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ artist: expect.anything(), active: true }),
      }),
    );
    expect(results[0].artist).toBe('Coldplay');
  });
});
