import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { CursorDTO } from '@app/shared';
import { Member, MemberKind } from '@app/gamification';
import { type AccountId, User } from 'src/auth';
import { ElectionService } from './election.service';
import { RollbackElectionDTO } from './dto/rollback-election.dto';
import type { ElectionID, NominationID } from './domain';

@Controller('election')
export class ElectionController {
  constructor(private readonly electionService: ElectionService) {}

  @ApiOperation({
    summary: '获取当前活跃的选举',
    operationId: 'getActiveElection',
    description: '获取当前正在进行的选举, 没有活跃选举时返回 null',
  })
  @ApiOkResponse({ description: '当前活跃的选举' })
  @Get('active')
  getActiveElection() {
    return this.electionService.getActiveElection();
  }

  @ApiOperation({
    summary: '获取提名列表',
    operationId: 'listNomination',
    description: '分页获取指定选举下的提名列表',
  })
  @ApiQuery({ name: 'cursor', description: '分页游标', required: false })
  @ApiQuery({ name: 'size', description: '每页数量' })
  @ApiParam({ name: 'electionId', description: '选举ID', type: String })
  @Get(':electionId/nomination')
  listNomination(
    @Param('electionId') electionId: ElectionID,
    @Query() dto: CursorDTO,
  ) {
    return this.electionService.listNomination(electionId, dto);
  }

  @ApiOperation({
    summary: '给提名投票',
    operationId: 'voteNomination',
    description: '给提名投票, 每个账号对同一提名只能投一票',
  })
  @ApiOkResponse({ description: '投票成功, 返回选票ID', type: String })
  @ApiParam({ name: 'nominationId', description: '提名ID', type: String })
  @Post('nomination/:nominationId/vote')
  voteNomination(
    @Param('nominationId') nominationId: NominationID,
    @User('id') accountId: AccountId,
  ) {
    return this.electionService.voteNomination(nominationId, accountId);
  }

  @ApiOperation({
    summary: '发起回滚选举的提案',
    operationId: 'rollbackElection',
    description:
      '发起回滚选举的治理提案, 提案通过后会撤销本次选举授予的理事会席位并将选举置为已中止',
  })
  @ApiCreatedResponse({ description: '提案ID', type: String })
  @ApiParam({ name: 'electionId', description: '选举ID', type: String })
  @Member(MemberKind.BD, MemberKind.Admin)
  @Post(':electionId/rollback')
  rollbackElection(
    @Param('electionId') electionId: ElectionID,
    @Body() dto: RollbackElectionDTO,
    @User('id') actor: AccountId,
  ) {
    return this.electionService.rollbackElection(electionId, dto, actor);
  }
}
