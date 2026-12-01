import { IEvent } from '@nestjs/cqrs';
import { ElectionID } from '../entity';

export class ElectionCreated implements IEvent {
  id = 'election.created';
  constructor(
    public readonly electionID: ElectionID,
    public readonly nominationEndAt: Date,
  ) {}
}
