import { Injectable, Logger, Module } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EntityManager } from '@mikro-orm/core';
import { differenceInMonths } from 'date-fns';
import { CreateElection, FinishElection } from './application';
import { ElectionExistsError } from './application/errors';
import { Election, ElectionStatus } from './domain';

const ELECTION_INTERVAL_MONTHS = 3;

@Injectable()
export class ElectionScheduler {
  private readonly logger = new Logger(ElectionScheduler.name);

  constructor(
    private readonly em: EntityManager,
    private readonly commandBus: CommandBus,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async scheduleElection() {
    const now = new Date();
    const latest = await this.em.findOne(
      Election,
      {},
      {
        orderBy: {
          createdAt: 'desc',
        },
      },
    );
    if (
      latest &&
      differenceInMonths(now, latest.createdAt) < ELECTION_INTERVAL_MONTHS
    ) {
      return;
    }
    const result = await this.commandBus.execute(new CreateElection());
    if (result.isErr()) {
      if (result.error instanceof ElectionExistsError) {
        return;
      }
      this.logger.error(
        `create election failed: ${result.error.key}`,
        result.error.cause,
      );
      return;
    }
    this.logger.log(`create election ${result.value} success`);
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async finishExpiredElection() {
    const now = new Date();
    const elections = await this.em.find(Election, {
      status: ElectionStatus.ACTIVE,
      nominationEndAt: {
        $lte: now,
      },
    });
    for (const election of elections) {
      const result = await this.commandBus.execute(
        new FinishElection(election.id),
      );
      if (result.isErr()) {
        this.logger.error(
          `finish election ${election.id} failed: ${result.error.key}`,
          result.error.cause,
        );
        continue;
      }
      this.logger.log(`finish election ${election.id} success`);
    }
  }
}

@Module({
  providers: [ElectionScheduler],
})
export class ElectionSchedulerModule {}
