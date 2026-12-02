"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("education_histories", {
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
      education_level: { type: Sequelize.TINYINT, allowNull: false },
      institution_name: { type: Sequelize.STRING, allowNull: false },
      major: { type: Sequelize.STRING, allowNull: true },
      front_title: { type: Sequelize.STRING, allowNull: true },
      back_title: { type: Sequelize.STRING, allowNull: true },
      graduation_year: { type: Sequelize.DATEONLY, allowNull: true },
      url: { type: Sequelize.STRING, allowNull: false },
      file_path: { type: Sequelize.STRING, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex("education_histories", ["user_id"], {
      name: "idx_education_histories_user_id",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("education_histories");
  },
};
