import { IEvent } from '@nestjs/cqrs';
import { ElectionID } from '../entity';

export class ElectionFinished implements IEvent {
  id = 'election.finished';
  constructor(public readonly electionID: ElectionID) {}
}
