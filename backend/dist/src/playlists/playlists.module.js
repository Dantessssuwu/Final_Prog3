"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlaylistsModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const songs_module_1 = require("../songs/songs.module");
const playlists_controller_1 = require("./playlists.controller");
const playlists_service_1 = require("./playlists.service");
let PlaylistsModule = class PlaylistsModule {
};
exports.PlaylistsModule = PlaylistsModule;
exports.PlaylistsModule = PlaylistsModule = __decorate([
    (0, common_1.Module)({
        imports: [songs_module_1.SongsModule],
        controllers: [playlists_controller_1.PlaylistsController],
        providers: [playlists_service_1.PlaylistsService, prisma_service_1.PrismaService],
    })
], PlaylistsModule);
//# sourceMappingURL=playlists.module.js.map