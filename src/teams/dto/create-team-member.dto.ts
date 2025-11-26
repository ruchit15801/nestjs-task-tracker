import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateTeamMemberDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsEmail()
  @MaxLength(160)
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  role?: string;
}

