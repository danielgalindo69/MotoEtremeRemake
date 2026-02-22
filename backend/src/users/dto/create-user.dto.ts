import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '../../common/enums/role.enum';

export class CreateUserDto {
    @IsString()
    nombre: string;

    @IsEmail()
    email: string;

    @IsString()
    @MinLength(6)
    password?: string; // Optional because ADMIN can create without password? Actually, usually required. Let's make it required but login will validate.

    @IsOptional()
    @IsString()
    image?: string;

    @IsOptional()
    @IsEnum(Role)
    role?: Role;
}
