"use strict";

module.exports = {
  async up(queryInterface) {
    await queryInterface.removeColumn("employee_histories", "url");
    await queryInterface.removeColumn("employee_histories", "file_path");
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn("employee_histories", "url", {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn("employee_histories", "file_path", {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },
};
