import { defineConfig } from '@mikro-orm/core';
import { database } from './src/configs/config.json';
import { SqliteDriver } from '@mikro-orm/sqlite';
import { Account, Credential, Identifier, Profile } from './src/auth';
import { Category } from './src/category';
import { Reply, Topic } from './src/topic';
import { SeedManager } from '@mikro-orm/seeder';
import { Migrator } from '@mikro-orm/migrations';
import {
  GovernanceMember,
  Proposal,
  ProposalSlot,
  TaskDefinition,
  UserTask,
  UserTaskProgress,
  Transaction,
  Vote,
  Wallet,
} from './libs/gamification/src';
import { CommentReply, Comment } from './src/comment';
import {
  Election,
  ElectionRollback,
  Nomination,
  NominationBallot,
} from './src/election/domain';

export default defineConfig({
  host: process.env.DB_HOST ?? database.host,
  user: process.env.DB_USER ?? database.user,
  password: process.env.DB_PASSWORD ?? database.pass,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : database.port,
  dbName: process.env.DB_DBNAME ?? database.db,
  driver: SqliteDriver,
  entities: [
    Identifier,
    Credential,
    Account,
    Profile,
    Category,
    Topic,
    Reply,
    Wallet,
    Transaction,
    GovernanceMember,
    Proposal,
    Vote,
    ProposalSlot,
    Comment,
    CommentReply,
    TaskDefinition,
    UserTask,
    UserTaskProgress,
    Election,
    ElectionRollback,
    Nomination,
    NominationBallot,
  ],
  extensions: [SeedManager, Migrator],
  allowGlobalContext: true,
  driverOptions: {
    statement_timeout: 5000,
  },
});
