"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("user_documents", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      doc_type: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      source: {
        type: Sequelize.ENUM("upload", "idenfy"),
        allowNull: false,
      },
      file_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "files",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      status: {
        type: Sequelize.ENUM(
          "verified",
          "pending_review",
          "expired",
          "rejected"
        ),
        allowNull: false,
        defaultValue: "pending_review",
      },
      verified_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      expires_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      issuing_country: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      document_number: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      metadata_json: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      instance_number: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      month_year: {
        type: Sequelize.TEXT,
        allowNull: true,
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

    // Indexes
    await queryInterface.addIndex("user_documents", ["user_id"], {
      name: "idx_user_documents_user_id",
    });

    await queryInterface.addIndex("user_documents", ["doc_type"], {
      name: "idx_user_documents_doc_type",
    });

    await queryInterface.addIndex("user_documents", ["status"], {
      name: "idx_user_documents_status",
    });

    await queryInterface.addIndex(
      "user_documents",
      ["user_id", "doc_type", "status"],
      {
        name: "idx_user_documents_lookup",
      }
    );

    await queryInterface.addIndex("user_documents", ["expires_at"], {
      name: "idx_user_documents_expires_at",
      where: {
        expires_at: {
          [Sequelize.Op.ne]: null,
        },
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("user_documents");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_user_documents_source";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_user_documents_status";'
    );
  },
};
