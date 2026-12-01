import { Context, Definition, Handler, Step } from '@app/engine';
import { err, ok, Result } from 'neverthrow';
import z from 'zod';
import { addMonths } from 'date-fns';
import {
  GovernanceMember,
  MemberGrantType,
  MemberKind,
} from '@app/gamification';
import { Election, ElectionID, ElectionRollback } from '../domain';
import {
  ElectionAlreadyRolledBack,
  ElectionNotFound,
} from '../application/errors';

export const electionRollbackDef = {
  key: 'election.rollback',
  ui: [
    {
      type: 'input',
      textType: 'text',
      label: 'Election ID',
      id: 'electionId',
    },
    {
      type: 'input',
      textType: 'text',
      label: 'reason',
      id: 'reason',
    },
  ],
  param: z.object({
    electionId: z.uuid(),
    reason: z.string(),
  }),
} satisfies Definition;

@Step(electionRollbackDef)
export class ElectionRollbackStep implements Handler<
  typeof electionRollbackDef
> {
  async handle(
    param: { electionId: string; reason: string },
    ctx: Context,
  ): Promise<Result<void, Error>> {
    const { em } = ctx;
    const now = new Date();
    const election = await em.findOne(Election, {
      id: param.electionId as ElectionID,
    });
    if (!election) {
      return err(new ElectionNotFound());
    }
    if (!election.rollback(param.reason)) {
      return err(new ElectionAlreadyRolledBack());
    }
    const electedBD = await em.find(GovernanceMember, {
      kind: MemberKind.BD,
      grantType: MemberGrantType.Election,
      startedAt: {
        $gte: election.createdAt,
      },
      $or: [{ endedAt: null }, { endedAt: { $gt: now } }],
    });
    for (const member of electedBD) {
      member.revoke(now, param.reason);
      em.persist(member);
    }
    const rollback = await em.findOne(ElectionRollback, { id: election.id });
    if (rollback) {
      const previousBD = await em.find(GovernanceMember, {
        id: { $in: rollback.bd.map((snapshot) => snapshot.memberId) },
      });
      for (const member of previousBD) {
        const base =
          member.endedAt && member.endedAt.getTime() > now.getTime()
            ? member.endedAt
            : now;
        member.endedAt = addMonths(base, 3);
        em.persist(member);
      }
      rollback.rolledBackAt = now;
      rollback.reason = param.reason;
      em.persist(rollback);
    }
    em.persist(election);
    return ok();
  }
}
