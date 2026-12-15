import * as migration_20261215_054624_initial from './20261215_054624_initial';

export const migrations = [
  {
    up: migration_20261215_054624_initial.up,
    down: migration_20261215_054624_initial.down,
    name: '20261215_054624_initial'
  },
];
