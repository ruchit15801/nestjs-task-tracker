import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TeamsService } from './teams.service';
import { TeamsController } from './teams.controller';
import { Team } from './entities/team.entity';
import { TeamMember } from './entities/team-member.entity';
import { AuthModule } from '../auth/auth.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Team, TeamMember]), AuthModule],
  controllers: [TeamsController],
  providers: [TeamsService, JwtAuthGuard],
  exports: [TeamsService, TypeOrmModule],
})
export class TeamsModule {}
