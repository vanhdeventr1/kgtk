"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("family_histories", "url", {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn("family_histories", "file_path", {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("family_histories", "file_path");
    await queryInterface.removeColumn("family_histories", "url");
  },
};
