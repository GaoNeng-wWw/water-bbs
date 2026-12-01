import { IEvent } from '@nestjs/cqrs';
import { NominationID } from '../entity';

export class NominationVotedEvent implements IEvent {
  id = 'nomination-voted';
  constructor(public readonly nominationID: NominationID) {}
}
