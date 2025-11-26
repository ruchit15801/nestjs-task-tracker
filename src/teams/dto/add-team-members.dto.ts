import { ArrayMinSize, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateTeamMemberDto } from './create-team-member.dto';

export class AddTeamMembersDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateTeamMemberDto)
  members: CreateTeamMemberDto[];
}
