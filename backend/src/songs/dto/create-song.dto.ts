import { IsBoolean, IsDateString, IsEmail, IsInt, IsOptional, IsPositive, IsString, MinLength } from 'class-validator';

export class CreateSongDto {
  @IsString()
  @MinLength(2)
  title!: string;

  @IsString()
  @MinLength(2)
  artist!: string;

  @IsOptional()
  @IsString()
  album?: string;

  @IsOptional()
  @IsInt()
  year?: number;

  @IsInt()
  @IsPositive()
  duration!: number;

  @IsString()
  @MinLength(2)
  genre!: string;

  @IsOptional()
  @IsDateString()
  releaseDate?: string;

  @IsOptional()
  @IsString()
  releaseTime?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEmail()
  contactEmail?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
