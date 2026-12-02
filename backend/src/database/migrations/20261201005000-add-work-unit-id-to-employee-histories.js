"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("employee_histories", "work_unit_id", {
      type: Sequelize.BIGINT,
      allowNull: true,
      references: {
        model: "work_units",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("employee_histories", "work_unit_id");
  },
};
