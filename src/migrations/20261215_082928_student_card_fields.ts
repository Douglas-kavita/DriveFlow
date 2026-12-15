import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "student_profiles" ADD COLUMN "id_number" varchar;
  ALTER TABLE "student_profiles" ADD COLUMN "pdl_number" varchar;
  ALTER TABLE "student_profiles" ADD COLUMN "class_label" varchar DEFAULT 'Class BC Combined';
  ALTER TABLE "_student_profiles_v" ADD COLUMN "version_id_number" varchar;
  ALTER TABLE "_student_profiles_v" ADD COLUMN "version_pdl_number" varchar;
  ALTER TABLE "_student_profiles_v" ADD COLUMN "version_class_label" varchar DEFAULT 'Class BC Combined';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "student_profiles" DROP COLUMN "id_number";
  ALTER TABLE "student_profiles" DROP COLUMN "pdl_number";
  ALTER TABLE "student_profiles" DROP COLUMN "class_label";
  ALTER TABLE "_student_profiles_v" DROP COLUMN "version_id_number";
  ALTER TABLE "_student_profiles_v" DROP COLUMN "version_pdl_number";
  ALTER TABLE "_student_profiles_v" DROP COLUMN "version_class_label";`)
}
