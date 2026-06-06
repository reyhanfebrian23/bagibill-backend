import { MigrationInterface, QueryRunner } from "typeorm";

export class AddWhatsappNumberToUsers1780758202281 implements MigrationInterface {
    name = 'AddWhatsappNumberToUsers1780758202281'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "whatsapp_number" character varying(20) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "UQ_7dc595f1eaa2def38abd023bfbf" UNIQUE ("whatsapp_number")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "UQ_7dc595f1eaa2def38abd023bfbf"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "whatsapp_number"`);
    }

}
