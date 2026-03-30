'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Create ENUM type for virus_scan_status
    await queryInterface.sequelize.query(`
      CREATE TYPE virus_scan_status AS ENUM ('unknown', 'scanning', 'clean', 'infected');
    `);

    await queryInterface.createTable('files', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4
      },
      storage_uri: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      original_name: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      mime_type: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      size_bytes: {
        type: Sequelize.BIGINT,
        allowNull: false
      },
      sha256: {
        type: Sequelize.TEXT,
        allowNull: true,
        unique: true
      },
      uploaded_by_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      virus_scan_status: {
        type: Sequelize.ENUM('unknown', 'scanning', 'clean', 'infected'),
        allowNull: true,
        defaultValue: 'unknown'
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        allowNull: true,
        type: Sequelize.DATE
      },
      deleted_at: {
        allowNull: true,
        type: Sequelize.DATE
      }
    });

    // Add indexes
    await queryInterface.addIndex('files', ['sha256'], {
      unique: true,
      name: 'files_sha256_unique'
    });

    await queryInterface.addIndex('files', ['uploaded_by_user_id'], {
      name: 'files_uploaded_by_user_id_idx'
    });

    await queryInterface.addIndex('files', ['mime_type'], {
      name: 'files_mime_type_idx'
    });

    await queryInterface.addIndex('files', ['virus_scan_status'], {
      name: 'files_virus_scan_status_idx'
    });

    await queryInterface.addIndex('files', ['size_bytes'], {
      name: 'files_size_bytes_idx'
    });

    await queryInterface.addIndex('files', ['created_at'], {
      name: 'files_created_at_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('files');

    // Drop the ENUM type
    await queryInterface.sequelize.query(`
      DROP TYPE IF EXISTS virus_scan_status;
    `);
  }
};