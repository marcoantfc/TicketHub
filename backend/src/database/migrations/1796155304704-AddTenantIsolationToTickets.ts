import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTenantIsolationToTickets1796155304704 implements MigrationInterface {
    name = 'AddTenantIsolationToTickets1796155304704'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_8e9b89b151c4e9c7919b93ee4f"`);
        await queryRunner.query(`ALTER TABLE "tickets" ADD "tenant_id" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "tickets" ADD "created_by" uuid NOT NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_96bb2f14a3cd3f8e046898b08b" ON "users"  ("tenant_id", "id") `);
        await queryRunner.query(`CREATE INDEX "IDX_c0448f562dbc0f60e2f20b5de8" ON "tickets"  ("tenant_id", "created_by") `);
        await queryRunner.query(`CREATE INDEX "IDX_e1a126ecacf62ebb1278519679" ON "tickets"  ("tenant_id", "created_at") `);
        await queryRunner.query(`CREATE INDEX "IDX_a1cec7351933c079cfb001946b" ON "tickets"  ("tenant_id", "status", "priority") `);
        await queryRunner.query(`ALTER TABLE "tickets" ADD CONSTRAINT "FK_d4beb915a8f7487afcb2d073c01" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "tickets" ADD CONSTRAINT "FK_c0448f562dbc0f60e2f20b5de8b" FOREIGN KEY ("created_by", "tenant_id") REFERENCES "users"("id","tenant_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tickets" DROP CONSTRAINT "FK_c0448f562dbc0f60e2f20b5de8b"`);
        await queryRunner.query(`ALTER TABLE "tickets" DROP CONSTRAINT "FK_d4beb915a8f7487afcb2d073c01"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a1cec7351933c079cfb001946b"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_e1a126ecacf62ebb1278519679"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_c0448f562dbc0f60e2f20b5de8"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_96bb2f14a3cd3f8e046898b08b"`);
        await queryRunner.query(`ALTER TABLE "tickets" DROP COLUMN "created_by"`);
        await queryRunner.query(`ALTER TABLE "tickets" DROP COLUMN "tenant_id"`);
        await queryRunner.query(`CREATE INDEX "IDX_8e9b89b151c4e9c7919b93ee4f" ON "tickets" USING btree ("priority", "status") `);
    }

}
