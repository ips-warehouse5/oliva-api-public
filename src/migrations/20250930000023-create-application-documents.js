"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("application_documents", {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      application_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "financing_applications",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      document_requirement_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "financing_document_requirements",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      file_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "files",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      document_type_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "document_types",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      status: {
        type: Sequelize.TEXT,
        allowNull: false,
        defaultValue: 'uploaded',
      },
      rejection_reason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      uploaded_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      verified_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      verified_by: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        allowNull: true,
        type: Sequelize.DATE,
      },
      deleted_at: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    // Add indexes
    await queryInterface.addIndex("application_documents", ["application_id"], {
      name: "idx_application_documents_application_id",
    });

    await queryInterface.addIndex("application_documents", ["document_type_id"], {
      name: "idx_application_documents_document_type_id",
    });

    await queryInterface.addIndex("application_documents", ["status"], {
      name: "idx_application_documents_status",
    });

    await queryInterface.addIndex("application_documents", ["deleted_at"], {
      name: "idx_application_documents_deleted_at",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("application_documents");
  },
};