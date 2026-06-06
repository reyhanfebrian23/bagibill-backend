import { MigrationInterface, QueryRunner } from "typeorm";

export class RenamePaymentStatusColumn1780755910649 implements MigrationInterface {
    name = 'RenamePaymentStatusColumn1780755910649'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "transaction_users" RENAME COLUMN "paymentStatus" TO "payment_status"`);
        await queryRunner.query(`ALTER TYPE "public"."transaction_users_paymentstatus_enum" RENAME TO "transaction_users_payment_status_enum"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TYPE "public"."transaction_users_payment_status_enum" RENAME TO "transaction_users_paymentstatus_enum"`);
        await queryRunner.query(`ALTER TABLE "transaction_users" RENAME COLUMN "payment_status" TO "paymentStatus"`);
    }

}
