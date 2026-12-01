import { ApplicationError, InternalError } from '@app/shared';
import {
  Command,
  CommandHandler,
  EventBus,
  ICommandHandler,
} from '@nestjs/cqrs';
import { err, ok, Result } from 'neverthrow';
import { AccountId } from 'src/auth';
import {
  Election,
  Nomination,
  NominationBallot,
  NominationID,
  NominationVotedEvent,
  VoteID,
} from '../../domain';
import {
  EntityManager,
  UniqueConstraintViolationException,
} from '@mikro-orm/core';
import {
  ElectionNotActive,
  ElectionNotFound,
  NominationNotFound,
} from '../errors';

export class NominationVote extends Command<Result<VoteID, ApplicationError>> {
  constructor(
    public readonly nominationID: NominationID,
    public readonly accountID: AccountId,
  ) {
    super();
  }
}

@CommandHandler(NominationVote)
export class NominationVoteSrv implements ICommandHandler<NominationVote> {
  constructor(
    private readonly em: EntityManager,
    private readonly eventBus: EventBus,
  ) {}
  async execute({
    nominationID,
    accountID,
  }: NominationVote): Promise<Result<VoteID, ApplicationError>> {
    const nomination = await this.em.findOne(Nomination, {
      id: nominationID,
    });
    if (!nomination) {
      return err(new NominationNotFound());
    }
    const election = await this.em.findOne(Election, {
      id: nomination.electionID,
    });
    if (!election) {
      return err(new ElectionNotFound());
    }
    const canVote = election.canVote();
    if (canVote.isErr()) {
      return canVote.mapErr((e) => e.toApplicationError());
    }
    const vote = this.em.create(NominationBallot, {
      voteAccountID: accountID,
      nominationID,
    });
    this.em.persist(vote);
    try {
      await this.em.flush();
      await this.eventBus.publish(new NominationVotedEvent(nominationID));
    } catch (e) {
      if (e instanceof UniqueConstraintViolationException) {
        return err(new ElectionNotActive());
      }
      return err(new InternalError(e));
    }
    return ok(vote.id);
  }
}
