import { MetaEntity } from '@app/shared';
import { type Opt } from '@mikro-orm/core';
import {
  Entity,
  Index,
  PrimaryKey,
  Property,
} from '@mikro-orm/decorators/legacy';
import { type AccountId } from 'src/auth';
import { v7 } from 'uuid';
import { type ElectionID } from './election.entity';

export type NominationID = string & { readonly __brand: unique symbol };
export type VoteID = string & { readonly __brand: unique symbol };

export const createVoteID = () => v7() as VoteID;
export const createNominationID = () => v7() as NominationID;

@Index({
  properties: ['accountID', 'electionID'],
})
@Entity()
export class Nomination extends MetaEntity {
  @PrimaryKey({ type: 'uuid', onCreate: createNominationID })
  id: Opt<NominationID>;
  @Property({ type: 'uuid' })
  accountID: AccountId;
  @Property({ type: 'uuid' })
  electionID: ElectionID;
  @Property({ type: 'text' })
  content: string;
  @Property({ type: 'int', default: 0 })
  agree: number;
}

@Index({
  properties: ['voteAccountID', 'nominationID'],
})
@Entity()
export class NominationBallot extends MetaEntity {
  @PrimaryKey({ type: 'uuid', onCreate: createVoteID })
  id: Opt<VoteID>;
  @Property({ type: 'uuid' })
  voteAccountID: AccountId;
  @Property({ type: 'uuid' })
  nominationID: NominationID;
}
