import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { Nomination, NominationVotedEvent } from '../../domain';
import { EntityManager, raw } from '@mikro-orm/core';

@EventsHandler(NominationVotedEvent)
export class NominationVotedEventHandler implements IEventHandler<NominationVotedEvent> {
  constructor(private readonly em: EntityManager) {}
  handle(event: NominationVotedEvent) {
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
