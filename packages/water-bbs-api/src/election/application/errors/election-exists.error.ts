import { ApplicationError } from '@app/shared';
import { HttpStatus } from '@nestjs/common';

export class ElectionExistsError extends ApplicationError {
  constructor() {
    super({
      key: 'ELECTION_EXISTS',
      status: HttpStatus.BAD_REQUEST,
    });
  }
}
