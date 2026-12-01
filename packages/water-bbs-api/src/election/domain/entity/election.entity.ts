import { MetaEntity } from '@app/shared';
import { type Opt } from '@mikro-orm/core';
import {
  Entity,
  Enum,
  PrimaryKey,
  Property,
} from '@mikro-orm/decorators/legacy';
import { err, ok } from 'neverthrow';
import { AccountId } from 'src/auth';
import type { MemberId } from '@app/gamification';
import { v7 } from 'uuid';
import { ElectionFinishedError, ElectionNotActive } from '../errors';

export type ElectionID = string & { readonly __brand: unique symbol };
export const createElectionID = () => v7() as ElectionID;

export enum ElectionStatus {
  ACTIVE,
  FINISHED,
  ABORTED,
  ROLLBACKED,
}

@Entity()
export class Election extends MetaEntity {
  @PrimaryKey({ type: 'uuid', onCreate: createElectionID })
  id: Opt<ElectionID>;
  @PrimaryKey({ type: 'datetime' })
  nominationEndAt: Date;
  @Enum(() => ElectionStatus)
  status: ElectionStatus;

  @Property({ type: 'string', nullable: true })
  abortReason?: string;

  abort(reason?: string) {
    if (this.status === ElectionStatus.ACTIVE) {
      this.status = ElectionStatus.ABORTED;
      this.abortReason = reason;
    }
  }
  rollback(reason?: string) {
    if (this.status === ElectionStatus.ROLLBACKED) {
      return false;
    }
    this.status = ElectionStatus.ROLLBACKED;
    this.abortReason = reason;
    return true;
  }
  finish(now: Date = new Date()) {
    if (
      this.status !== ElectionStatus.ACTIVE ||
      this.nominationEndAt.getTime() > now.getTime()
    ) {
      return false;
    }
    this.status = ElectionStatus.FINISHED;
    return true;
  }
  canCreateNomination(now: Date = new Date()) {
    if (
      this.status !== ElectionStatus.ACTIVE ||
      this.nominationEndAt.getTime() <= now.getTime()
    ) {
      return err(new ElectionFinishedError());
    }
    return ok(true);
  }
  canVote(now: Date = new Date()) {
    if (
      this.status !== ElectionStatus.ACTIVE ||
      this.nominationEndAt.getTime() <= now.getTime()
    ) {
      return err(new ElectionNotActive());
    }
    return ok(true);
  }
}

export type BDSnapshot = {
  memberId: MemberId;
  accountId: AccountId;
  startedAt: string;
  endedAt: string | null;
};

@Entity()
export class ElectionRollback extends MetaEntity {
  @PrimaryKey({ type: 'uuid' })
  id: Opt<ElectionID>;
  @Property({ type: 'jsonb' })
  bd: BDSnapshot[];
  @Property({ type: 'datetime', nullable: true })
  rolledBackAt?: Date;
  @Property({ type: 'text', nullable: true })
  reason?: string;
}
