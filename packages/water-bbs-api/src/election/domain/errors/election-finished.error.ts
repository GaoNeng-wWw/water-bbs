import { DomainError } from '@app/shared';

export class ElectionFinishedError extends DomainError {
  constructor() {
    super({
      key: 'exception.ELECTION_FINISHED',
    });
  }
}
