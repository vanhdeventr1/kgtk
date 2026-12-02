"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("organization_histories", {
      id: {
        type: Sequelize.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: { model: "users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      organization_no: { type: Sequelize.STRING, allowNull: true },
      organization_name: { type: Sequelize.STRING, allowNull: false },
      organization_type: { type: Sequelize.TINYINT, allowNull: false },
      organization_position: { type: Sequelize.STRING, allowNull: false },
      start_date: { type: Sequelize.DATEONLY, allowNull: false },
      end_date: { type: Sequelize.DATEONLY, allowNull: false },
      url: { type: Sequelize.STRING, allowNull: true },
      file_path: { type: Sequelize.STRING, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex("organization_histories", ["user_id"], {
      name: "idx_organization_histories_user_id",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("organization_histories");
  },
};
