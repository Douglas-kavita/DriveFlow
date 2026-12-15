import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_assessments_assessor_role" ADD VALUE 'receptionist';
  ALTER TYPE "public"."enum__assessments_v_version_assessor_role" ADD VALUE 'receptionist';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "assessments" ALTER COLUMN "assessor_role" SET DATA TYPE text;
  DROP TYPE "public"."enum_assessments_assessor_role";
  CREATE TYPE "public"."enum_assessments_assessor_role" AS ENUM('instructor', 'teacher');
  ALTER TABLE "assessments" ALTER COLUMN "assessor_role" SET DATA TYPE "public"."enum_assessments_assessor_role" USING "assessor_role"::"public"."enum_assessments_assessor_role";
  ALTER TABLE "_assessments_v" ALTER COLUMN "version_assessor_role" SET DATA TYPE text;
  DROP TYPE "public"."enum__assessments_v_version_assessor_role";
  CREATE TYPE "public"."enum__assessments_v_version_assessor_role" AS ENUM('instructor', 'teacher');
  ALTER TABLE "_assessments_v" ALTER COLUMN "version_assessor_role" SET DATA TYPE "public"."enum__assessments_v_version_assessor_role" USING "version_assessor_role"::"public"."enum__assessments_v_version_assessor_role";`)
}
