import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UsersService } from '../users/users.service';
export declare class AuthController {
    private readonly authService;
    private readonly usersService;
    constructor(authService: AuthService, usersService: UsersService);
    register(dto: RegisterDto): Promise<{
        access_token: string;
        role: import(".prisma/client").$Enums.Role;
        email: string;
    }>;
    login(dto: LoginDto): Promise<{
        access_token: string;
        role: import(".prisma/client").$Enums.Role;
        email: string;
    }>;
    me(req: any): Promise<{
        id: string;
        email: string;
        role: import(".prisma/client").$Enums.Role;
    } | null>;
}
