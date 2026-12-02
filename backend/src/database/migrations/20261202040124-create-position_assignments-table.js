"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("position_assignments", {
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
      position_name: { type: Sequelize.STRING, allowNull: false },
      position_type: { type: Sequelize.TINYINT, allowNull: false },
      position_assignment_type: { type: Sequelize.TINYINT, allowNull: false },
      institution_name: { type: Sequelize.STRING, allowNull: false },
      number_sk: { type: Sequelize.STRING, allowNull: false },
      position_date: { type: Sequelize.DATEONLY, allowNull: false },
      url: { type: Sequelize.STRING, allowNull: true },
      file_path: { type: Sequelize.STRING, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex("position_assignments", ["user_id"], {
      name: "idx_position_assignments_user_id",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("position_assignments");
  },
};
