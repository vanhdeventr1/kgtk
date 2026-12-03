"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("periodic_performance_histories", {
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
      work_unit_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: { model: "work_units", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      assessment_year: { type: Sequelize.INTEGER, allowNull: false },
      assessment_period_type: { type: Sequelize.TINYINT, allowNull: false },
      period_start_date: { type: Sequelize.DATEONLY, allowNull: false },
      period_end_date: { type: Sequelize.DATEONLY, allowNull: false },
      agency_name: { type: Sequelize.STRING, allowNull: false },
      employee_name: { type: Sequelize.STRING, allowNull: false },
      employee_nip: { type: Sequelize.STRING, allowNull: false },
      rank_type: { type: Sequelize.TINYINT, allowNull: false },
      employee_position: { type: Sequelize.STRING, allowNull: false },
      organization_performance_rating: {
        type: Sequelize.TINYINT,
        allowNull: false,
      },
      distribution_pattern: { type: Sequelize.TEXT, allowNull: true },
      work_result_items: { type: Sequelize.JSON, allowNull: false },
      work_result_rating: { type: Sequelize.TINYINT, allowNull: false },
      work_behavior_items: { type: Sequelize.JSON, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex(
      "periodic_performance_histories",
      ["user_id"],
      { name: "idx_periodic_performance_histories_user_id" },
    );
    await queryInterface.addIndex(
      "periodic_performance_histories",
      ["user_id", "assessment_year", "assessment_period_type"],
      {
        unique: true,
        name: "uq_periodic_performance_histories_user_period",
      },
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("periodic_performance_histories");
  },
};
