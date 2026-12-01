import { IEvent } from '@nestjs/cqrs';
import { type AccountId } from 'src/auth';
import { ElectionID, NominationID } from '../entity';

export class NominationCreated implements IEvent {
  id = 'nomination.created';
  constructor(
    public readonly nominationID: NominationID,
    public readonly electionID: ElectionID,
    public readonly accountID: AccountId,
  ) {}
}
