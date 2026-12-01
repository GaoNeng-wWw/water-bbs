import { DomainError } from '@app/shared';

export class ElectionNotActive extends DomainError {
  constructor() {
    super({
      key: 'exception.ELECTION_NOT_ACTIVE',
    });
  }
}
