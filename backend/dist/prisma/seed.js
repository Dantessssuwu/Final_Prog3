"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcrypt");
const prisma = new client_1.PrismaClient();
async function main() {
    const songs = [
        {
            title: 'Sol de verano',
            artist: 'Luna Garcia',
            album: 'Calor',
            year: 2020,
            duration: 210,
            releaseDate: new Date('2020-01-15'),
            releaseTime: '10:00:00',
            description: 'Cancion ideal para el verano, totalmente gratis.',
            contactEmail: 'luna@email.com',
            genre: 'Pop',
        },
        {
            title: 'Amor eterno',
            artist: 'Carlos Rios',
            album: 'Romantico',
            year: 2019,
            duration: 250,
            releaseDate: new Date('2019-02-14'),
            releaseTime: '20:30:00',
            description: 'Una balada que llega al alma.',
            genre: 'Balada',
        },
        {
            title: 'Ritmo salvaje',
            artist: 'DJ Max',
            album: 'Fiesta',
            year: 2021,
            duration: 180,
            releaseDate: new Date('2021-05-10'),
            releaseTime: '22:00:00',
            description: 'Perfecta para bailar toda la noche.',
            contactEmail: 'djmax@music.net',
            genre: 'Electronica',
        },
        {
            title: 'Lluvia de estrellas',
            artist: 'Estela Azul',
            album: 'Galaxia',
            year: 2018,
            duration: 160,
            releaseDate: new Date('2018-11-22'),
            releaseTime: '18:45:00',
            description: 'Una obra espacial sin comparacion.',
            genre: 'Ambient',
        },
        {
            title: 'Tiempos modernos',
            artist: 'Retro Beat',
            album: 'Vintage',
            year: 2022,
            duration: 240,
            releaseDate: new Date('2022-03-30'),
            releaseTime: '19:15:00',
            description: 'Sonidos clasicos en tiempos modernos.',
            contactEmail: 'contacto@retro.com',
            genre: 'Synth',
        },
        {
            title: 'Fuego y pasion',
            artist: 'Valentina Rey',
            album: 'Latidos',
            year: 2023,
            duration: 200,
            releaseDate: new Date('2023-07-01'),
            releaseTime: '21:00:00',
            description: 'Romance ardiente y letras profundas.',
            contactEmail: 'valentina@rey.com',
            genre: 'Latin',
        },
    ];
    for (const song of songs) {
        await prisma.song.create({ data: song });
    }
    const adminEmail = 'admin@example.com';
    const adminExists = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!adminExists) {
        const passwordHash = await bcrypt.hash('admin123', 10);
        await prisma.user.create({ data: { email: adminEmail, passwordHash, role: 'admin' } });
    }
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map