"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("family_histories", "nik", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addIndex("family_histories", ["nik"], {
      name: "uq_family_histories_nik",
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex("family_histories", "uq_family_histories_nik");
    await queryInterface.removeColumn("family_histories", "nik");
  },
};
