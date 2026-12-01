import { ApplicationError } from '@app/shared';
import {
  Command,
  CommandHandler,
  EventBus,
  ICommandHandler,
} from '@nestjs/cqrs';
import { err, ok, Result } from 'neverthrow';
import { EntityManager } from '@mikro-orm/core';
import {
  Election,
  ElectionFinished,
  ElectionID,
  ElectionStatus,
} from '../../domain';
import { ElectionNotActive, ElectionNotFound } from '../errors';

export class FinishElection extends Command<Result<void, ApplicationError>> {
  constructor(public readonly electionID: ElectionID) {
    super();
  }
}

@CommandHandler(FinishElection)
export class FinishElectionSrv implements ICommandHandler<FinishElection> {
  constructor(
    private readonly em: EntityManager,
    private readonly eventBus: EventBus,
  ) {}
  async execute(
    command: FinishElection,
  ): Promise<Result<void, ApplicationError>> {
    const election = await this.em.findOne(Election, {
      id: command.electionID,
    });
    if (!election) {
      return err(new ElectionNotFound());
    }
    if (election.status !== ElectionStatus.ACTIVE) {
      return err(new ElectionNotActive());
    }
    if (!election.finish()) {
      return err(new ElectionNotActive());
    }
    this.em.persist(election);
    await this.em.flush();
    await this.eventBus.publish(new ElectionFinished(command.electionID));
    return ok();
  }
}
