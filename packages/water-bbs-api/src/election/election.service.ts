import { CursorDTO } from '@app/shared';
import { Injectable } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateProposal, ProposalKind } from '@app/gamification';
import { AccountId } from 'src/auth';
import {
  GetActiveElection,
  ListNomination,
  NominationVote,
} from './application';
import { ElectionID, NominationID } from './domain';
import { RollbackElectionDTO } from './dto/rollback-election.dto';
import { electionRollbackDef } from './steps';

@Injectable()
export class ElectionService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  getActiveElection() {
    return this.queryBus.execute(new GetActiveElection());
  }

  listNomination(electionID: ElectionID, dto: CursorDTO) {
    return this.queryBus.execute(new ListNomination(electionID, dto));
  }

  voteNomination(nominationID: NominationID, accountID: AccountId) {
    return this.commandBus.execute(new NominationVote(nominationID, accountID));
  }

  rollbackElection(
    electionID: ElectionID,
    dto: RollbackElectionDTO,
    actor: AccountId,
  ) {
    return this.commandBus.execute(
      new CreateProposal(
        dto.title,
        [
          {
            stepName: electionRollbackDef.key,
            param: {
              electionId: electionID,
              reason: dto.reason,
            },
          },
        ],
        dto.reason,
        dto.emergency ? ProposalKind.Emergency : ProposalKind.Normal,
        actor,
        new Date(dto.proposalEndAt),
      ),
    );
  }
}
