import { IEvent } from '@nestjs/cqrs';
import { ElectionID } from '../entity';

export class ElectionAborted implements IEvent {
  id = 'election.aborted';
  constructor(
    public readonly electionID: ElectionID,
    public readonly abortReason?: string,
  ) {}
}
