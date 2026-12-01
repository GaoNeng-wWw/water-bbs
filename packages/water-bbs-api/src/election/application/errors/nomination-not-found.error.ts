import { ApplicationError } from '@app/shared';
import { HttpStatus } from '@nestjs/common';

export class NominationNotFound extends ApplicationError {
  constructor() {
    super({
      key: 'exception.NOMINATION_NOT_FOUND',
      status: HttpStatus.NOT_FOUND,
    });
  }
}
