import { ApplicationError, InfraError } from '@app/shared';
import {
  Command,
  CommandHandler,
  EventBus,
  ICommandHandler,
} from '@nestjs/cqrs';
import { err, ok, Result } from 'neverthrow';
import {
  Election,
  ElectionID,
  Nomination,
  NominationCreated,
  NominationID,
} from '../../domain';
import { AccountId } from 'src/auth';
import {
  EntityManager,
  UniqueConstraintViolationException,
} from '@mikro-orm/core';
import { ElectionNotFound, NominationAlreadyCreatedError } from '../errors';

export class CreateNomination extends Command<
  Result<NominationID, ApplicationError>
> {
  constructor(
    public readonly electionID: ElectionID,
    public readonly accountID: AccountId,
    public readonly content: string,
  ) {
    super();
  }
}

@CommandHandler(CreateNomination)
export class CreateNominationSrv implements ICommandHandler<CreateNomination> {
  constructor(
    private readonly em: EntityManager,
    private readonly eventBus: EventBus,
  ) {}
  async execute({
    electionID,
    accountID,
    content,
  }: CreateNomination): Promise<Result<NominationID, ApplicationError>> {
    const election = await this.em.findOne(Election, {
      id: electionID,
    });
    if (!election) {
      return err(new ElectionNotFound());
    }
    const canCreate = election.canCreateNomination();
    if (canCreate.isErr()) {
      return canCreate.mapErr((e) => e.toApplicationError());
    }
    const nomination = this.em.create(Nomination, {
      accountID,
      electionID,
      content,
      agree: 0,
    });
    this.em.persist(nomination);
    try {
      await this.em.flush();
      await this.eventBus.publish(
        new NominationCreated(nomination.id, electionID, accountID),
      );
    } catch (e) {
      if (e instanceof UniqueConstraintViolationException) {
        return err(new NominationAlreadyCreatedError());
      }
      return err(new InfraError({ cause: e as Error | undefined }));
    }
    return ok(nomination.id);
  }
}
