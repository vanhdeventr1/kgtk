"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("work_assignments", {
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
      work_assignment_name: { type: Sequelize.STRING, allowNull: false },
      team_scope_type: { type: Sequelize.TINYINT, allowNull: false },
      role_in_team: { type: Sequelize.TINYINT, allowNull: false },
      institution: { type: Sequelize.STRING, allowNull: true },
      sk_number: { type: Sequelize.STRING, allowNull: false },
      sk_date: { type: Sequelize.DATEONLY, allowNull: false },
      url: { type: Sequelize.STRING, allowNull: false },
      file_path: { type: Sequelize.STRING, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex("work_assignments", ["user_id"], {
      name: "idx_work_assignments_user_id",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("work_assignments");
  },
};
