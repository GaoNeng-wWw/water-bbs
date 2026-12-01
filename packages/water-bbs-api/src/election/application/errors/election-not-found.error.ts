import { ApplicationError } from '@app/shared';
import { HttpStatus } from '@nestjs/common';
export class ElectionNotFound extends ApplicationError {
  constructor() {
    super({
      key: 'exception.ELECTION_NOT_FOUND',
      status: HttpStatus.NOT_FOUND,
    });
  }
}
