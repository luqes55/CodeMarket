import { IsOptional, IsString } from 'class-validator';

export class CreateUserDto {

  @IsString()
  clerkId: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  role?: string;
}