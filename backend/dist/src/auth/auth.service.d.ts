import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { UsersService } from '../users/users.service';
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    validateUser(email: string, pass: string): Promise<{
        id: string;
        createdAt: Date;
        email: string;
        passwordHash: string;
        role: import(".prisma/client").$Enums.Role;
    }>;
    register(email: string, password: string, role?: Role): Promise<{
        access_token: string;
        role: import(".prisma/client").$Enums.Role;
        email: string;
    }>;
    login(email: string, password: string): Promise<{
        access_token: string;
        role: import(".prisma/client").$Enums.Role;
        email: string;
    }>;
    private signToken;
}
