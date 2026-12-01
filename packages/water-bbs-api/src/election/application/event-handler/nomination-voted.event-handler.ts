import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { Nomination, NominationVoted } from '../../domain';
import { EntityManager, raw } from '@mikro-orm/core';

@EventsHandler(NominationVoted)
export class NominationVotedEventHandler implements IEventHandler<NominationVoted> {
  constructor(private readonly em: EntityManager) {}
  handle(event: NominationVoted) {
    const { nominationID } = event;
    this.em.nativeUpdate(
      Nomination,
      {
        id: nominationID,
      },
      {
        agree: raw(`agree + 1`),
      },
    );
    return;
  }
}
