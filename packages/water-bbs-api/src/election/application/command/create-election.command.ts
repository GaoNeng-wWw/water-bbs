import { ApplicationError } from '@app/shared';
import {
  Command,
  CommandHandler,
  EventBus,
  ICommandHandler,
} from '@nestjs/cqrs';
import { err, ok, Result } from 'neverthrow';
import {
  createElectionID,
  Election,
  ElectionCreated,
  ElectionID,
  ElectionRollback,
  ElectionStatus,
} from '../../domain';
import { EntityManager } from '@mikro-orm/core';
import { ElectionExistsError } from '../errors';
import { addDays } from 'date-fns';
import { GovernanceMember, MemberKind } from '@app/gamification';

export class CreateElection extends Command<
  Result<ElectionID, ApplicationError>
> {
  constructor(public readonly durationDays: number = 7) {
    super();
  }
}

@CommandHandler(CreateElection)
export class CreateElectionSrv implements ICommandHandler<CreateElection> {
  constructor(
    private readonly em: EntityManager,
    private readonly eventBus: EventBus,
  ) {}
  async execute(
    command: CreateElection,
  ): Promise<Result<ElectionID, ApplicationError>> {
    const now = new Date();
    const activeElection = await this.em.findOne(Election, {
      status: ElectionStatus.ACTIVE,
      nominationEndAt: {
        $gt: now,
      },
    });
    if (activeElection) {
      return err(new ElectionExistsError());
    }
    const electionId = createElectionID();
    const inOfficeBD = await this.em.find(GovernanceMember, {
      kind: MemberKind.BD,
      startedAt: { $lt: now },
      $or: [{ endedAt: null }, { endedAt: { $gt: now } }],
    });
    const election = this.em.create(Election, {
      id: electionId,
      nominationEndAt: addDays(now, command.durationDays),
      status: ElectionStatus.ACTIVE,
    });
    this.em.persist(election);
    this.em.persist(
      this.em.create(ElectionRollback, {
        id: electionId,
        bd: inOfficeBD.map((member) => ({
          memberId: member.id,
          accountId: member.accountId,
          startedAt: member.startedAt.toISOString(),
          endedAt: member.endedAt?.toISOString() ?? null,
        })),
      }),
    );
    await this.em.flush();
    await this.eventBus.publish(
      new ElectionCreated(election.id, election.nominationEndAt),
    );
    return ok(election.id);
  }
}
