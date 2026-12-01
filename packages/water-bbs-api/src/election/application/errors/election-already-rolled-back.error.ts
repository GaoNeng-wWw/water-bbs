import { ApplicationError } from '@app/shared';
import { HttpStatus } from '@nestjs/common';

export class ElectionAlreadyRolledBack extends ApplicationError {
  constructor() {
    super({
      key: 'exception.ELECTION_ALREADY_ROLLED_BACK',
      status: HttpStatus.BAD_REQUEST,
    });
  }
}
