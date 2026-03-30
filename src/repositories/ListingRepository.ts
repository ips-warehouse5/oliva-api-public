import { Transaction, Op, Sequelize } from "sequelize";
import { db } from "@/models";

const {
  Listing,
  ListingMedia,
  ListingFinancials,
  ListingFees,
  ListingClosing,
  ListingSEO,
  ListingLabels,
  CalculatorSession,
} = db;
export type FindOptions = {
  transaction?: Transaction;
};



export const findById = async (id: string, opts: FindOptions = {}) => {
  return Listing.findByPk(id, {
    attributes: ["id", "name", "status", "type", "currency", "locales_enabled"],
    transaction: opts.transaction,
  });
};
export const findByIdWithAttributes = async (id: string, attributes: string[], opts: FindOptions = {}) => {
  return Listing.findOne({
    where: { id },
    attributes: attributes,
    transaction: opts.transaction,
  });
};

export const findAllListing = (args: any) => {
  return Listing.findAll({
    ...(args ? { ...args } : {}),
  });
};

export const createListing = (args: any, otherArgs?: any) => {
  return Listing.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

export const updateListing = (args: any, opts?: any) => {
  return Listing.update(args, {
    ...(opts ? { ...opts } : {}),
  });
};

export const bulkCreateListings = (data: any[], otherArgs?: any) => {
  return Listing.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

export const findMediaByListingId = async (
  listingId: string,
  opts: FindOptions = {}
) => {
  return ListingMedia.findOne({
    where: { listing_id: listingId },
    attributes: ["photos", "video_links", "floorplans", "investment_memo"],
    transaction: opts.transaction,
  });
};

export const findLatestFinancials = async (
  listingId: string,
  opts: FindOptions = {}
) => {
  return ListingFinancials.findOne({
    where: { listing_id: listingId },
    order: [["calculated_at", "DESC"]],
    transaction: opts.transaction,
  });
};

export const findFees = async (listingId: string, opts: FindOptions = {}) => {
  return ListingFees.findOne({
    where: { listing_id: listingId },
    transaction: opts.transaction,
  });
};

export const findClosing = async (
  listingId: string,
  opts: FindOptions = {}
) => {
  return ListingClosing.findOne({
    where: { listing_id: listingId },
    transaction: opts.transaction,
  });
};

export const findSeo = async (listingId: string, opts: FindOptions = {}) => {
  return ListingSEO.findOne({
    where: { listing_id: listingId },
    transaction: opts.transaction,
  });
};

export const findLatestCalculatorSession = async (
  listingId: string,
  opts: FindOptions = {}
) => {
  return CalculatorSession.findOne({
    where: { listing_id: listingId },
    order: [["created_at", "DESC"]],
    attributes: ["input_json", "output_json"],
    transaction: opts.transaction,
  });
};

export const createFinancials = async (
  payload: any,
  opts: FindOptions = {}
) => {
  return ListingFinancials.create(payload, { transaction: opts.transaction });
};

export const findLabelsByListingId = async (
  listingId: string,
  opts: FindOptions = {}
) => {
  return ListingLabels.findOne({
    where: { listing_id: listingId },
    order: [["generated_at", "DESC"]],
    transaction: opts.transaction,
  });
};

export const upsertLabels = async (
  listingId: string,
  labels: string[],
  ruleVersion: string,
  opts: FindOptions = {}
) => {
  return ListingLabels.create(
    {
      listing_id: listingId,
      labels,
      rule_version: ruleVersion,
      generated_at: new Date(),
    },
    { transaction: opts.transaction }
  );
};

export const findCalculatorSessions = (
  listingId: string,
  opts: FindOptions = {}
) => {
  return CalculatorSession.findAll({
    where: { listing_id: listingId },
    order: [["created_at", "DESC"]],
    transaction: opts.transaction,
  });
};

export const createCalculatorSessionForPayload = (
  payload: any,
  opts: FindOptions = {}
) => {
  return CalculatorSession.create(payload, { transaction: opts.transaction });
};

export const createListingFinancials = (
  payload: any,
  opts: FindOptions = {}
) => {
  return ListingFinancials.create(
    {
      ...payload,
      calculated_at: new Date(),
    },
    { transaction: opts.transaction }
  );
};

export const findCalculatorSessionById = async (
  sessionId: string,
  opts: FindOptions = {}
) => {
  return CalculatorSession.findByPk(sessionId, {
    transaction: opts.transaction,
  });
};

export const updateSessionCommitted = async (
  sessionId: string,
  committedBy: string,
  opts: FindOptions = {}
) => {
  return CalculatorSession.update(
    { committed: true, committed_by: committedBy, updated_at: new Date() },
    { where: { id: sessionId }, transaction: opts.transaction }
  );
};

export const upsertListingClosing = async (data: any, opts?: any) => {
  const existing = await ListingClosing.findOne({
    where: { listing_id: data.listing_id },
    ...(opts ? { ...opts } : {}),
  });

  if (existing) {
    return ListingClosing.update(data, {
      where: { listing_id: data.listing_id },
      ...(opts ? { ...opts } : {}),
    });
  }

  return ListingClosing.create(data, { ...(opts ? { ...opts } : {}) });
};

// export const getAlllistings = async (
//   transaction: any,
//   page: number = 1,
//   limit: number = 12,
//   search?: string
// ) => {
//   const offset = (page - 1) * limit;

//   const whereClause: any = {};
//   if (search) {
//     whereClause.name = { [Op.iLike]: `%${search}%` };
//   }

//   return await Listing.findAndCountAll({
//     where: whereClause,
//     include: [
//       {
//         model: db.ListingFinancials,
//         as: "financials",
//         required: false,
//       },
//       {
//         model: db.ResaleListingDetails,
//         as: "resaleDetails",
//         required: false,
//         include: [
//           {
//             model: db.Country,
//             as: "countryDetails",
//             attributes: ["name"],
//             required: false
//           },
//           {
//             model: db.City,
//             as: "cityDetails",
//             attributes: ["name"],
//             required: false
//           }
//         ]
//       },
//       {
//         model: db.OffPlanProjectDetails,
//         as: "offplanProject",
//         required: false,
//         include: [
//           {
//             model: db.Country,
//             as: "countryDetails",
//             attributes: ["name"],
//             required: false
//           },
//           {
//             model: db.City,
//             as: "cityDetails",
//             attributes: ["name"],
//             required: false
//           }
//         ]
//       },
//       {
//         model: db.OffPlanUnits,
//         as: "units",
//         required: false,
//       },
//       {
//         model: db.OffPlanTimeline,
//         as: "timeline",
//         required: false,
//       },
//     ],
//     distinct: true, // THIS IS THE KEY FIX!
//     subQuery: false, // Add this to prevent subquery issues
//     order: [['created_at', 'DESC']],
//     limit,
//     offset,
//     transaction
//   });
// };

export const getAlllistings = async () => {


  const whereClause: any = { status: "published" };
  const rows = await Listing.findAll({
    where: whereClause,
    include: [
      {
        model: db.Promotion,
        as: "promotion",
        attributes: ["id", "city", "country"]
      },
      {
        model: db.ListingMedia,
        as: "media",
        attributes: ["photos", "video_links", "floorplans", "investment_memo"],
      },
      {
        model: db.Agent,
        as: "agent",
      },
      {
        model: db.ListingSEO,
        as: "seo",
      },

    ],
    order: [["created_at", "DESC"]],
    distinct: true,
    col: "id",
  });


  const data = rows.map((row: any) => {
    const plain = row.get({ plain: true });

    return {
      id: plain.id,
      name: plain.name,
      status: plain.status,
      type: plain.type,
      annual_net_income: plain.annual_net_income,
      annual_net_yield: plain.annual_net_yield,
      built_up_area: plain.built_up_area,
      beds: plain.beds,
      asking_price: plain.asking_price,
      price_per_sqft: plain.price_per_sqft,
      city: plain.promotion?.city ? plain.promotion.city : null,
      country: plain.promotion?.country ? plain.promotion.country : null,
      media: plain.media ? plain.media : null,
      agent: plain.agent ? plain.agent : null,
      seo: plain.seo ? plain.seo : null,
      created_at: plain.created_at
    };
  });

  return {
    rows: data,
  };
};


export const getListingsWithPagination = async (
  transaction: any,
  page: number = 1,
  limit: number = 10,
  search?: string,
  sortBy?: string,
  sortOrder?: string
) => {
  const offset = (page - 1) * limit;

  const whereClause: any = {};

  /* -------------------- SEARCH -------------------- */
  if (search && search.trim() !== "") {
    const words = search.trim().toLowerCase().split(/\s+/);

    whereClause[Op.and] = words.map((word: string) => ({
      [Op.or]: [
        Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("Listing.name")),
          { [Op.like]: `%${word}%` }
        ),
        Sequelize.where(
          Sequelize.fn(
            "LOWER",
            Sequelize.cast(Sequelize.col("Listing.status"), "TEXT")
          ),
          { [Op.like]: `%${word}%` }
        ),
        Sequelize.where(
          Sequelize.fn(
            "LOWER",
            Sequelize.cast(Sequelize.col("Listing.type"), "TEXT")
          ),
          { [Op.like]: `%${word}%` }
        ),
        Sequelize.where(
          Sequelize.cast(Sequelize.col("Listing.annual_net_yield"), "TEXT"),
          { [Op.like]: `%${word}%` }
        ),
        Sequelize.where(
          Sequelize.cast(Sequelize.col("Listing.beds"), "TEXT"),
          { [Op.like]: `%${word}%` }
        ),
        Sequelize.where(
          Sequelize.cast(Sequelize.col("Listing.asking_price"), "TEXT"),
          { [Op.like]: `%${word}%` }
        ),
        Sequelize.where(
          Sequelize.cast(Sequelize.col("Listing.price_per_sqft"), "TEXT"),
          { [Op.like]: `%${word}%` }
        ),
        Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("promotions.city")),
          { [Op.like]: `%${word}%` }
        )
      ]
    }));
  }

  /* -------------------- SORT -------------------- */
  const validSortFields = [
    "name",
    "status",
    "type",
    "annual_net_yield",
    "beds",
    "asking_price",
    "price_per_sqft",
    "created_at",
    "city"
  ];

  const validSortOrders = ["ASC", "DESC"];

  const sortField = validSortFields.includes(sortBy || "")
    ? sortBy
    : "created_at";

  const sortDirection = validSortOrders.includes(sortOrder?.toUpperCase())
    ? sortOrder!.toUpperCase()
    : "DESC";

  let order: any[] = [];

  // Sorting by city (Area table)
  if (sortField === "city") {
    order = [
      [{ model: db.Area, as: "area" }, "name", sortDirection],
      ["created_at", "DESC"]
    ];
  }
  // Case-insensitive text sorting
  else if (["name"].includes(sortField)) {
    order = [
      [Sequelize.fn("LOWER", Sequelize.col(`Listing.${sortField}`)), sortDirection],
      ["created_at", "DESC"]
    ];
  }
  else {
    order = [[sortField, sortDirection]];
  }

  /* -------------------- QUERY -------------------- */
  const { rows, count } = await Listing.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: db.Promotion,
        as: "promotion",
        attributes: ["id", "city", "country"]
      }
    ],
    order,
    limit,
    offset,
    distinct: true,
    col: "id",
    transaction
  });

  /* -------------------- RESPONSE FORMAT -------------------- */
  const data = rows.map((row: any) => {
    const plain = row.get({ plain: true });

    return {
      id: plain.id,
      name: plain.name,
      status: plain.status,
      type: plain.type,
      annual_net_yield: plain.annual_net_yield,
      built_up_area: plain.built_up_area,
      beds: plain.beds,
      asking_price: plain.asking_price,
      price_per_sqft: plain.price_per_sqft,
      city: plain.promotion?.city ? plain.promotion.city : null,
      country: plain.promotion?.country ? plain.promotion.country : null,
      created_at: plain.created_at
    };
  });

  return {
    rows: data,
    count,
    page,
    limit,
    totalPages: Math.ceil(count / limit)
  };
};

export const getPropertiesWithPagination = async (page: number = 1, limit: number = 10, transaction: any) => {

  const offset = (page - 1) * limit;

  const whereClause: any = { status: "published" };
  const { rows, count } = await Listing.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: db.Promotion,
        as: "promotion",
        attributes: ["id", "city", "country"]
      },
      // {
      //   model: db.Agent,
      //   as: "agent",
      //   attributes: ["id", "name", "email", "phone"]
      // },
      {
        model: db.ListingMedia,
        as: "media",
        attributes: ["photos", "video_links", "floorplans", "investment_memo"],
      },
      {
        model: db.Agent,
        as: "agent",
      },
      {
        model: db.ListingSEO,
        as: "seo",
      },

    ],
    order: [["created_at", "DESC"]],
    limit: limit,
    offset: offset,
    distinct: true,
    col: "id",
    transaction
  });


  const data = rows.map((row: any) => {
    const plain = row.get({ plain: true });

    return {
      id: plain.id,
      name: plain.name,
      status: plain.status,
      type: plain.type,
      annual_net_income: plain.annual_net_income,
      annual_net_yield: plain.annual_net_yield,
      built_up_area: plain.built_up_area,
      beds: plain.beds,
      asking_price: plain.asking_price,
      price_per_sqft: plain.price_per_sqft,
      city: plain.promotion?.city ? plain.promotion.city : null,
      country: plain.promotion?.country ? plain.promotion.country : null,
      media: plain.media ? plain.media : null,
      agent: plain.agent ? plain.agent : null,
      seo: plain.seo ? plain.seo : null,
      created_at: plain.created_at
    };
  });

  return {
    rows: data,
    count,
    page,
    limit,
    totalPages: Math.ceil(count / limit)
  };
};