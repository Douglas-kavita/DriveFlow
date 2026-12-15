import * as migration_20261215_054624_initial from './20261215_054624_initial';
import * as migration_20261215_082928_student_card_fields from './20261215_082928_student_card_fields';
import * as migration_20261215_083301_receptionist_signs from './20261215_083301_receptionist_signs';

export const migrations = [
  {
    up: migration_20261215_054624_initial.up,
    down: migration_20261215_054624_initial.down,
    name: '20261215_054624_initial',
  },
  {
    up: migration_20261215_082928_student_card_fields.up,
    down: migration_20261215_082928_student_card_fields.down,
    name: '20261215_082928_student_card_fields',
  },
  {
    up: migration_20261215_083301_receptionist_signs.up,
    down: migration_20261215_083301_receptionist_signs.down,
    name: '20261215_083301_receptionist_signs'
  },
];
