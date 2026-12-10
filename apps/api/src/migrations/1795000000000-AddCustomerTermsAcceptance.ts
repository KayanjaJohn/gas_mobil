import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddCustomerTermsAcceptance1795000000000 implements MigrationInterface {
  name = "AddCustomerTermsAcceptance1795000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("users");
    if (!table) throw new Error("users table does not exist");

    if (!table.findColumnByName("termsAcceptedAt")) {
      await queryRunner.addColumn("users", new TableColumn({
        name: "termsAcceptedAt",
        type: "timestamp",
        isNullable: true,
      }));
    }

    const refreshed = await queryRunner.getTable("users");
    if (refreshed && !refreshed.findColumnByName("termsVersion")) {
      await queryRunner.addColumn("users", new TableColumn({
        name: "termsVersion",
        type: "varchar",
        length: "20",
        isNullable: true,
      }));
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("users");
    if (table?.findColumnByName("termsVersion")) {
      await queryRunner.dropColumn("users", "termsVersion");
    }
    const refreshed = await queryRunner.getTable("users");
    if (refreshed?.findColumnByName("termsAcceptedAt")) {
      await queryRunner.dropColumn("users", "termsAcceptedAt");
    }
  }
}
