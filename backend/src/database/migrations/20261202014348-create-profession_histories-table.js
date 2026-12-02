"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("professions_histories", {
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
      profession_name: { type: Sequelize.STRING, allowNull: false },
      certificate_number: { type: Sequelize.STRING, allowNull: false },
      certificate_date: { type: Sequelize.DATEONLY, allowNull: false },
      institution: { type: Sequelize.STRING, allowNull: true },
      profession_classification: { type: Sequelize.TINYINT, allowNull: false },
      front_title: { type: Sequelize.STRING, allowNull: true },
      back_title: { type: Sequelize.STRING, allowNull: true },
      url: { type: Sequelize.STRING, allowNull: false },
      file_path: { type: Sequelize.STRING, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex("professions_histories", ["user_id"], {
      name: "idx_professions_histories_user_id",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("professions_histories");
  },
};
