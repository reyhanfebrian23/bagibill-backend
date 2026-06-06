import { MigrationInterface, QueryRunner } from "typeorm";

export class AutoMigration1780755601069 implements MigrationInterface {
    name = 'AutoMigration1780755601069'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "place_menus" ("id" SERIAL NOT NULL, "uuid" uuid NOT NULL DEFAULT uuid_generate_v4(), "place_id" integer NOT NULL, "name" character varying NOT NULL, "description" character varying, "price" numeric(18,2) NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, CONSTRAINT "UQ_71950749bc3de772c25d0ad0691" UNIQUE ("uuid"), CONSTRAINT "PK_20273db216de31b53679c33f1cc" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "places" ("id" SERIAL NOT NULL, "uuid" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "description" character varying, "tax_percentage" numeric(5,2) NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, CONSTRAINT "UQ_1d5dea65cf6fa94406efb22a4f5" UNIQUE ("uuid"), CONSTRAINT "PK_1afab86e226b4c3bc9a74465c12" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "transaction_items" ("id" SERIAL NOT NULL, "uuid" uuid NOT NULL DEFAULT uuid_generate_v4(), "transaction_id" integer NOT NULL, "menu_id" integer, "menu_name" character varying NOT NULL, "price" numeric(18,2) NOT NULL, "quantity" integer NOT NULL, "subtotal" numeric(18,2) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_fe7e7e6852ce76de2366eec724a" UNIQUE ("uuid"), CONSTRAINT "PK_ff5a487ad820dccafd53bebf578" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "transaction_user_items" ("id" SERIAL NOT NULL, "uuid" uuid NOT NULL DEFAULT uuid_generate_v4(), "transaction_user_id" integer NOT NULL, "transaction_item_id" integer NOT NULL, "amount" numeric(18,2) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_e2ff3a3edaa7ffed3bbc61331ab" UNIQUE ("uuid"), CONSTRAINT "PK_bb9c130b1a6931bae5595fd3b79" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."transaction_users_role_enum" AS ENUM('pic', 'member')`);
        await queryRunner.query(`CREATE TYPE "public"."transaction_users_paymentstatus_enum" AS ENUM('unpaid', 'waiting_confirmation', 'paid', 'rejected')`);
        await queryRunner.query(`CREATE TABLE "transaction_users" ("id" SERIAL NOT NULL, "uuid" uuid NOT NULL DEFAULT uuid_generate_v4(), "transaction_id" integer NOT NULL, "user_id" integer NOT NULL, "role" "public"."transaction_users_role_enum" NOT NULL DEFAULT 'member', "amount" numeric(18,2) NOT NULL DEFAULT '0', "paymentStatus" "public"."transaction_users_paymentstatus_enum" NOT NULL DEFAULT 'unpaid', "paid_at" TIMESTAMP, "approved_at" TIMESTAMP, "approved_by" integer, "rejection_reason" character varying, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_b5159133392fea94758944b7c5b" UNIQUE ("uuid"), CONSTRAINT "PK_9faac6f06d4a926e92996b27448" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."transactions_status_enum" AS ENUM('pending', 'completed')`);
        await queryRunner.query(`CREATE TABLE "transactions" ("id" SERIAL NOT NULL, "uuid" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "transaction_date" date NOT NULL, "place_id" integer NOT NULL, "created_by" integer NOT NULL, "tax_percentage" numeric(5,2) NOT NULL, "total_amount" numeric(18,2) NOT NULL, "status" "public"."transactions_status_enum" NOT NULL DEFAULT 'pending', "is_archived" boolean NOT NULL DEFAULT false, "notes" character varying, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, CONSTRAINT "UQ_71ee7072c1ba2c23edc34fabfee" UNIQUE ("uuid"), CONSTRAINT "PK_a219afd8dd77ed80f5a862f1db9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "users" ("id" SERIAL NOT NULL, "uuid" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(255) NOT NULL, "email" character varying(255) NOT NULL, "password" character varying NOT NULL, "avatar" character varying, "isActive" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, CONSTRAINT "UQ_951b8f1dfc94ac1d0301a14b7e1" UNIQUE ("uuid"), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TABLE "transactions"`);
        await queryRunner.query(`DROP TYPE "public"."transactions_status_enum"`);
        await queryRunner.query(`DROP TABLE "transaction_users"`);
        await queryRunner.query(`DROP TYPE "public"."transaction_users_paymentstatus_enum"`);
        await queryRunner.query(`DROP TYPE "public"."transaction_users_role_enum"`);
        await queryRunner.query(`DROP TABLE "transaction_user_items"`);
        await queryRunner.query(`DROP TABLE "transaction_items"`);
        await queryRunner.query(`DROP TABLE "places"`);
        await queryRunner.query(`DROP TABLE "place_menus"`);
    }

}
