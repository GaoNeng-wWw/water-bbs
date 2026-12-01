import { ApplicationError } from '@app/shared';
import { HttpStatus } from '@nestjs/common';

export class ElectionNotActive extends ApplicationError {
  constructor() {
    super({
      key: 'exception.ELECTION_NOT_ACTIVE',
      status: HttpStatus.BAD_REQUEST,
    });
  }
}
