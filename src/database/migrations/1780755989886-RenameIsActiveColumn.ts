import { MigrationInterface, QueryRunner } from "typeorm";

export class RenameIsActiveColumn1780755989886 implements MigrationInterface {
    name = 'RenameIsActiveColumn1780755989886'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" RENAME COLUMN "isActive" TO "is_active"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" RENAME COLUMN "is_active" TO "isActive"`);
    }

}
