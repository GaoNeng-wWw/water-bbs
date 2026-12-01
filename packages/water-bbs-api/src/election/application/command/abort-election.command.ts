import { ApplicationError } from '@app/shared';
import {
  Command,
  CommandHandler,
  EventBus,
  ICommandHandler,
} from '@nestjs/cqrs';
import { err, ok, Result } from 'neverthrow';
import {
  Election,
  ElectionAborted,
  ElectionID,
  ElectionStatus,
} from '../../domain';
import { EntityManager } from '@mikro-orm/core';
import { ElectionNotActive, ElectionNotFound } from '../errors';

export class AbortElection extends Command<Result<void, ApplicationError>> {
  constructor(
    public readonly electionID: ElectionID,
    public readonly abortReason?: string,
  ) {
    super();
  }
}

@CommandHandler(AbortElection)
export class AbortElectionSrv implements ICommandHandler<AbortElection> {
  constructor(
    private readonly em: EntityManager,
    private readonly eventBus: EventBus,
  ) {}
  async execute(
    command: AbortElection,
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
    election.abort();
    this.em.persist(election);
    await this.em.flush();
    await this.eventBus.publish(
      new ElectionAborted(command.electionID, command.abortReason),
    );
    return ok();
  }
}
