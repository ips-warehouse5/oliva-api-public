'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('listing_seo', 'schema_json_ld', {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    await queryInterface.renameColumn('listing_seo', 'schema_json_ld', 'schema_org');
    await queryInterface.renameColumn('listing_seo', 'meta_title', 'title');
    await queryInterface.renameColumn('listing_seo', 'meta_description', 'description');



  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('listing_seo', 'schema_org', {
      type: Sequelize.JSONB,
      allowNull: true,
    });

    await queryInterface.renameColumn('listing_seo', 'schema_org', 'schema_json_ld');
    await queryInterface.renameColumn('listing_seo', 'title', 'meta_title');
    await queryInterface.renameColumn('listing_seo', 'description', 'meta_description');
  }
};
