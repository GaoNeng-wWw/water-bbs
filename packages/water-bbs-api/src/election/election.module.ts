import { Module } from '@nestjs/common';
import { ElectionService } from './election.service';
import { ElectionController } from './election.controller';
import {
  AbortElectionSrv,
  CreateElectionSrv,
  CreateNominationSrv,
  FinishElectionSrv,
  NominationVoteSrv,
} from './application/command';
import { GetActiveElectionSrv, ListNominationSrv } from './application/query';
import { NominationVotedEventHandler } from './application/event-handler';
import { ElectionRollbackStep } from './steps';

@Module({
  controllers: [ElectionController],
  providers: [
    ElectionService,
    CreateElectionSrv,
    AbortElectionSrv,
    CreateNominationSrv,
    FinishElectionSrv,
    NominationVoteSrv,
    GetActiveElectionSrv,
    ListNominationSrv,
    NominationVotedEventHandler,
    ElectionRollbackStep,
  ],
})
export class ElectionModule {}
