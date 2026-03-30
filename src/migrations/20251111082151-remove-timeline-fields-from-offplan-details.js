'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable('offplan_project_details');

    // Remove timeline fields that should be in offplan_timeline table instead
    if (tableDesc.handover_quarter) {
      await queryInterface.removeColumn('offplan_project_details', 'handover_quarter');
    }

    if (tableDesc.handover_date) {
      await queryInterface.removeColumn('offplan_project_details', 'handover_date');
    }

    if (tableDesc.construction_status) {
      await queryInterface.removeColumn('offplan_project_details', 'construction_status');
    }
  },

  async down(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable('offplan_project_details');

    // Add back the timeline fields if rollback is needed
    if (!tableDesc.handover_quarter) {
      await queryInterface.addColumn('offplan_project_details', 'handover_quarter', {
        type: Sequelize.STRING,
        allowNull: true,
        comment: 'Handover quarter (e.g., Q4 2024)'
      });
    }

    if (!tableDesc.handover_date) {
      await queryInterface.addColumn('offplan_project_details', 'handover_date', {
        type: Sequelize.DATE,
        allowNull: true,
        comment: 'Handover date'
      });
    }

    if (!tableDesc.construction_status) {
      await queryInterface.addColumn('offplan_project_details', 'construction_status', {
        type: Sequelize.STRING,
        allowNull: true,
        comment: 'Construction status'
      });
    }
  }
};
