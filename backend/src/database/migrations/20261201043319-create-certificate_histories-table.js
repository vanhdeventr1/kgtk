"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("certificate_histories", {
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
      certificate_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      certificate_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      certificate_type: {
        type: Sequelize.TINYINT,
        allowNull: false,
      },
      organizer: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      issued_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },
      expired_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },
      issued_place: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      score: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      url: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      file_path: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      note: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      created_by: {
        type: Sequelize.BIGINT,
        allowNull: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex("certificate_histories", ["user_id"], {
      name: "idx_certificate_histories_user_id",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("certificate_histories");
  },
};
