import { MigrationInterface, QueryRunner } from "typeorm";

export class FixTransactionsAndUsers1781580811026 implements MigrationInterface {
    name = 'FixTransactionsAndUsers1781580811026'

    public async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`ALTER TABLE "transactions" ALTER COLUMN "place_id" DROP NOT NULL`);

        await queryRunner.query(`ALTER TABLE "transactions" ADD "receipt_url" character varying`);

        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "whatsapp_number" SET DEFAULT ''`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "whatsapp_number" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "transactions" DROP COLUMN "receipt_url"`);
        await queryRunner.query(`ALTER TABLE "transactions" ALTER COLUMN "place_id" SET NOT NULL`);
    }

}
