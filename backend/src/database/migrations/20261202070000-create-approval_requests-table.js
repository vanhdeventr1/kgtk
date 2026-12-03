"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("approval_requests", {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      entity_type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      entity_id: {
        type: Sequelize.BIGINT,
        allowNull: false,
      },
      submitted_by: {
        type: Sequelize.BIGINT,
        allowNull: false,
        references: { model: "users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: "PENDING",
      },
      record_snapshot: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      note: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      reviewed_by: {
        type: Sequelize.BIGINT,
        allowNull: true,
        references: { model: "users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      reviewed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addIndex(
      "approval_requests",
      ["entity_type", "entity_id"],
      { unique: true, name: "uq_approval_requests_entity" },
    );
    await queryInterface.addIndex("approval_requests", ["status"], {
      name: "idx_approval_requests_status",
    });
    await queryInterface.addIndex("approval_requests", ["submitted_by"], {
      name: "idx_approval_requests_submitted_by",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("approval_requests");
  },
};
