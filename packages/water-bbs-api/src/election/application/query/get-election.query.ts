import { ApplicationError } from '@app/shared';
import { Election, ElectionID, ElectionStatus } from '../../domain';
import { ok, Result } from 'neverthrow';
import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { EntityManager } from '@mikro-orm/core';

export type ElectionSummary = {
  id: ElectionID;
  status: ElectionStatus;
};
export class GetActiveElection extends Query<
  Result<ElectionSummary | null, ApplicationError>
> {
  constructor() {
    super();
  }
}

@QueryHandler(GetActiveElection)
export class GetActiveElectionSrv implements IQueryHandler<GetActiveElection> {
  constructor(private readonly em: EntityManager) {}
  async execute(): Promise<Result<ElectionSummary | null, ApplicationError>> {
    const election = await this.em.findOne(Election, {
      nominationEndAt: {
        $gt: new Date(),
      },
    });
    if (!election) {
      return ok(null);
    }
    return ok({
      id: election.id,
      status: election.status,
    });
  }
}
