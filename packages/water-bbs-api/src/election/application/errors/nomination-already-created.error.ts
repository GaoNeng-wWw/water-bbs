import { ApplicationError } from '@app/shared';

export class NominationAlreadyCreatedError extends ApplicationError {
  constructor() {
    super({
      key: 'NOMINATION-ALREADY-CREATED',
    });
  }
}
