import { ApplicationError, CursorDTO, CursorPagination } from '@app/shared';
import { EntityManager } from '@mikro-orm/core';
import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { ok, Result } from 'neverthrow';
import { AccountId, Profile } from 'src/auth';
import { ElectionID, Nomination, NominationID } from 'src/election/domain';

type NominationSummary = {
  id: NominationID;
  content: string;
  agree: number;
  author: {
    id: AccountId;
    nick: string;
  };
};

export class ListNomination extends Query<
  Result<CursorPagination<NominationSummary>, ApplicationError>
> {
  constructor(
    public readonly electionID: ElectionID,
    public readonly dto: CursorDTO,
  ) {
    super();
  }
}

@QueryHandler(ListNomination)
export class ListNominationSrv implements IQueryHandler<ListNomination> {
  constructor(private readonly em: EntityManager) {}
  async execute(
    query: ListNomination,
  ): Promise<Result<CursorPagination<NominationSummary>, ApplicationError>> {
    const nominations = await this.em.findByCursor(Nomination, {
      first: query.dto.size,
      after: query.dto.cursor,
      orderBy: {
        agree: 'desc',
      },
      where: {
        electionID: query.electionID,
      },
    });
    const ret: NominationSummary[] = [];
    for (const nomination of nominations.items) {
      const profile = await this.em.findOne(Profile, {
        accountId: nomination.accountID,
      });
      if (!profile) {
        continue;
      }
      ret.push({
        id: nomination.id,
        content: nomination.content,
        agree: nomination.agree,
        author: {
          id: nomination.accountID,
          nick: profile.nick,
        },
      });
    }
    return ok(
      new CursorPagination({
        items: ret,
        total: nominations.totalCount,
        hasNext: nominations.hasNextPage,
        hasPrev: nominations.hasPrevPage,
      }),
    );
  }
}
