"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("achievement_histories", {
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
      award_name: { type: Sequelize.STRING, allowNull: false },
      achievement_level: { type: Sequelize.TINYINT, allowNull: false },
      achievement_group: { type: Sequelize.TINYINT, allowNull: false },
      achievement_type: { type: Sequelize.TINYINT, allowNull: false },
      provider_institution: { type: Sequelize.STRING, allowNull: false },
      number_sk: { type: Sequelize.STRING, allowNull: false },
      year_acquired: { type: Sequelize.INTEGER, allowNull: false },
      url: { type: Sequelize.STRING, allowNull: false },
      file_path: { type: Sequelize.STRING, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex("achievement_histories", ["user_id"], {
      name: "idx_achievement_histories_user_id",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("achievement_histories");
  },
};
