// migrations/20251020-rename-closing-documents.js
"use strict";
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.renameTable(
        "closing_documents",
        "closing_document",
        { transaction: t }
      );
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.transaction(async (t) => {
      await queryInterface.renameTable(
        "closing_document",
        "closing_documents",
        { transaction: t }
      );
    });
  },
};
