import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MongoRepository } from 'typeorm';
import { ObjectId } from 'mongodb';
import { Team } from './entities/team.entity';
import { TeamMember } from './entities/team-member.entity';
import { CreateTeamDto } from './dto/create-team.dto';
import { AddTeamMembersDto } from './dto/add-team-members.dto';

@Injectable()
export class TeamsService {
  constructor(
    @InjectRepository(Team)
    private readonly teamsRepository: MongoRepository<Team>,
    @InjectRepository(TeamMember)
    private readonly membersRepository: MongoRepository<TeamMember>,
  ) {}

  async create(dto: CreateTeamDto) {
    const team = await this.teamsRepository.save(
      this.teamsRepository.create({
        name: dto.name,
      }),
    );
    if (dto.members?.length) {
      const members = dto.members.map((member) =>
        this.membersRepository.create({
          ...member,
          teamId: team._id,
        }),
      );
      await this.membersRepository.save(members);
    }
    const members = await this.membersRepository.findBy({ teamId: team._id });
    return { ...team, members };
  }

  async findAll() {
    const teams = await this.teamsRepository.find();
    return Promise.all(
      teams.map(async (team) => {
        const members = await this.membersRepository.findBy({
          teamId: team._id,
        });
        return { ...team, members };
      }),
    );
  }

  async addMembers(teamId: string, dto: AddTeamMembersDto) {
    const id = new ObjectId(teamId);
    const team = await this.teamsRepository.findOneBy({ _id: id });
    if (!team) {
      throw new NotFoundException('Team not found');
    }
    const members = dto.members.map((member) =>
      this.membersRepository.create({
        ...member,
        teamId: team._id,
      }),
    );
    await this.membersRepository.save(members);
    const allMembers = await this.membersRepository.findBy({
      teamId: team._id,
    });
    return { ...team, members: allMembers };
  }
}
