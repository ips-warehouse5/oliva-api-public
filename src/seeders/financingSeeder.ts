import {
  findOneFinancingCategory,
  createFinancingCategory,
  updateFinancingCategory,
} from "../repositories/FinancingCategoriesRepository";

import {
  findOneFinancingCategoryLang,
  createFinancingCategoryLang,
  updateFinancingCategoryLang,
} from "../repositories/FinancingCategoryLangRepository";

import {
  findOneFinancingType,
  createFinancingType,
  updateFinancingType,
} from "../repositories/FinancingTypesRepository";

import {
  findOneFinancingTypeLang,
  createFinancingTypeLang,
  updateFinancingTypeLang,
} from "../repositories/FinancingTypeLangRepository";

import {
  findOneFinancingFeature,
  createFinancingFeature,
} from "../repositories/FinancingFeaturesRepository";

import {
  findOneFinancingFeatureLang,
  createFinancingFeatureLang,
  updateFinancingFeatureLang,
} from "../repositories/FinancingFeatureLangRepository";

import {
  findActiveLanguages,
} from "../repositories/LanguageRepository";

export const seedFinancing = async () => {
  try {
    console.log("\x1b[36m🏦 Seeding financing categories and types...\x1b[0m");

    // Define predefined UUIDs for consistent seeding
    const categoryUUIDs = {
      'mortgage-financing': '550e8400-e29b-41d4-a716-446655440000',
      'others-financing': '550e8400-e29b-41d4-a716-446655440001'
    };

    const typeUUIDs = {
      'fixed-residential': '660e8400-e29b-41d4-a716-446655440000',
      'variable-residential': '660e8400-e29b-41d4-a716-446655440001',
      'commercial-mortgage': '660e8400-e29b-41d4-a716-446655440002',
      'lease-rental-based-lending': '660e8400-e29b-41d4-a716-446655440003',
      'islamic-murabaha-ijara': '660e8400-e29b-41d4-a716-446655440008',
      'off-plan-financing': '660e8400-e29b-41d4-a716-446655440004',
      'seller-financing': '660e8400-e29b-41d4-a716-446655440005',
      'lombard-loan': '660e8400-e29b-41d4-a716-446655440006',
      'bridge-mezzanine': '660e8400-e29b-41d4-a716-446655440007'
    };

    // Define multilingual data
    const categoryTranslations = {
      'mortgage-financing': {
        en: 'Mortgage financing',
        es: 'Financiamiento hipotecario',
        ru: 'Ипотечное финансирование',
        zh: '抵押贷款融资',
        hi: 'गिरवी वित्तपोषण'
      },
      'others-financing': {
        en: 'Others financing',
        es: 'Otros financiamientos',
        ru: 'Другое финансирование',
        zh: '其他融资',
        hi: 'अन्य वित्तपोषण'
      }
    };

    const typeTranslations = {
      'fixed-residential': {
        en: { name: 'Fixed Residential mortgage', description: 'Personal homes & small investments' },
        es: { name: 'Hipoteca residencial fija', description: 'Casas personales y pequeñas inversiones' },
        ru: { name: 'Фиксированная жилищная ипотека', description: 'Личные дома и малые инвестиции' },
        zh: { name: '固定住宅抵押贷款', description: '个人住房和小额投资' },
        hi: { name: 'निश्चित आवासीय गिरवी', description: 'व्यक्तिगत घर और छोटे निवेश' }
      },
      'variable-residential': {
        en: { name: 'Variable Residential mortgage', description: 'Personal homes & small investments' },
        es: { name: 'Hipoteca residencial variable', description: 'Casas personales y pequeñas inversiones' },
        ru: { name: 'Переменная жилищная ипотека', description: 'Личные дома и малые инвестиции' },
        zh: { name: '可变住宅抵押贷款', description: '个人住房和小额投资' },
        hi: { name: 'परिवर्तनीय आवासीय गिरवी', description: 'व्यक्तिगत घर और छोटे निवेश' }
      },
      'commercial-mortgage': {
        en: { name: 'Commercial mortgage', description: 'Personal homes & small investments' },
        es: { name: 'Hipoteca comercial', description: 'Casas personales y pequeñas inversiones' },
        ru: { name: 'Коммерческая ипотека', description: 'Личные дома и малые инвестиции' },
        zh: { name: '商业抵押贷款', description: '个人住房和小额投资' },
        hi: { name: 'वाणिज्यिक गिरवी', description: 'व्यक्तिगत घर और छोटे निवेश' }
      },
      'lease-rental-based-lending': {
        en: { name: 'Lease-rental based lending', description: 'Personal homes & small investments' },
        es: { name: 'Préstamos basados en arrendamiento', description: 'Casas personales y pequeñas inversiones' },
        ru: { name: 'Кредитование на основе аренды', description: 'Личные дома и малые инвестиции' },
        zh: { name: '基于租赁的放贷', description: '个人住房和小额投资' },
        hi: { name: 'पट्टा-किराया आधारित उधार', description: 'व्यक्तिगत घर और छोटे निवेश' }
      },
      'islamic-murabaha-ijara': {
        en: { name: 'Islamic Murabaha/Ijara', description: 'Personal homes & small investments' },
        es: { name: 'Murabaha/Ijara Islámica', description: 'Casas personales y pequeñas inversiones' },
        ru: { name: 'Исламская Мурабаха/Иджара', description: 'Личные дома и малые инвестиции' },
        zh: { name: '伊斯兰穆拉巴哈/伊贾拉', description: '个人住房和小额投资' },
        hi: { name: 'इस्लामिक मुराबाहा/इजारा', description: 'व्यक्तिगत घर और छोटे निवेश' }
      },
      'off-plan-financing': {
        en: { name: 'Off-plan financing', description: 'Personal homes & small investments' },
        es: { name: 'Financiamiento fuera de plano', description: 'Casas personales y pequeñas inversiones' },
        ru: { name: 'Финансирование по плану', description: 'Личные дома и малые инвестиции' },
        zh: { name: '期房融资', description: '个人住房和小额投资' },
        hi: { name: 'ऑफ-प्लान वित्तपोषण', description: 'व्यक्तिगत घर और छोटे निवेश' }
      },
      'seller-financing': {
        en: { name: 'Seller financing', description: 'Personal homes & small investments' },
        es: { name: 'Financiamiento del vendedor', description: 'Casas personales y pequeñas inversiones' },
        ru: { name: 'Финансирование продавца', description: 'Личные дома и малые инвестиции' },
        zh: { name: '卖方融资', description: '个人住房和小额投资' },
        hi: { name: 'विक्रेता वित्तपोषण', description: 'व्यक्तिगत घर और छोटे निवेश' }
      },
      'lombard-loan': {
        en: { name: 'Lombard loan', description: 'Personal homes & small investments' },
        es: { name: 'Préstamo lombardo', description: 'Casas personales y pequeñas inversiones' },
        ru: { name: 'Ломбардный кредит', description: 'Личные дома и малые инвестиции' },
        zh: { name: '伦巴第贷款', description: '个人住房和小额投资' },
        hi: { name: 'लोम्बार्ड ऋण', description: 'व्यक्तिगत घर और छोटे निवेश' }
      },
      'bridge-mezzanine': {
        en: { name: 'Bridge / Mezzanine', description: 'Personal homes & small investments' },
        es: { name: 'Puente / Mezzanine', description: 'Casas personales y pequeñas inversiones' },
        ru: { name: 'Мостовое / Мезонинное', description: 'Личные дома и малые инвестиции' },
        zh: { name: '过桥/夹层', description: '个人住房和小额投资' },
        hi: { name: 'ब्रिज / मेज़ानाइन', description: 'व्यक्तिगत घर और छोटे निवेश' }
      }
    };

    const typeFeatures = {
      'fixed-residential': [
        {
          en: 'Are a first-time home buyer',
          es: 'Eres un comprador de casa por primera vez',
          ru: 'Покупаете дом впервые',
          zh: '您是首次购房者',
          hi: 'आप पहली बार घर खरीदने वाले हैं'
        },
        {
          en: 'Want a long-term property investment',
          es: 'Quiere una inversión inmobiliaria a largo plazo',
          ru: 'Хотите долгосрочную инвестицию в недвижимость',
          zh: '想要长期房地产投资',
          hi: 'लंबी अवधि की संपत्ति निवेश चाहते हैं'
        },
        {
          en: 'Prefer stable monthly payments that never change',
          es: 'Prefiere pagos mensuales estables que nunca cambien',
          ru: 'Предпочитаете стабильные ежемесячные платежи, которые никогда не меняются',
          zh: '更喜欢永不变化的稳定月付款',
          hi: 'स्थिर मासिक भुगतान पसंद करते हैं जो कभी नहीं बदलते'
        }
      ],
      'variable-residential': [
        {
          en: 'Are comfortable with rate fluctuations',
          es: 'Se sienten cómodos con las fluctuaciones de tasas',
          ru: 'Комфортно относитесь к колебаниям ставок',
          zh: '对利率波动感到舒适',
          hi: 'दर में उतार-चढ़ाव के साथ सहज हैं'
        },
        {
          en: 'Want potentially lower initial rates',
          es: 'Quiere tasas iniciales potencialmente más bajas',
          ru: 'Хотите потенциально более низкие начальные ставки',
          zh: '希望获得可能更低的初始利率',
          hi: 'संभावित रूप से कम प्रारंभिक दरें चाहते हैं'
        },
        {
          en: 'Plan to refinance or sell within few years',
          es: 'Planea refinanciar o vender en pocos años',
          ru: 'Планируете рефинансировать или продать в течение нескольких лет',
          zh: '计划在几年内再融资或出售',
          hi: 'कुछ वर्षों में पुनर्वित्त या बेचने की योजना है'
        }
      ],
      'commercial-mortgage': [
        {
          en: 'Invest in commercial real estate',
          es: 'Invertir en bienes raíces comerciales',
          ru: 'Инвестировать в коммерческую недвижимость',
          zh: '投资商业房地产',
          hi: 'वाणिज्यिक अचल संपत्ति में निवेश करें'
        },
        {
          en: 'Need financing for office buildings or retail spaces',
          es: 'Necesita financiamiento para edificios de oficinas o espacios comerciales',
          ru: 'Нужно финансирование для офисных зданий или торговых помещений',
          zh: '需要为办公楼或零售空间融资',
          hi: 'कार्यालय भवनों या खुदरा स्थानों के लिए वित्तपोषण की आवश्यकता है'
        },
        {
          en: 'Want to generate rental income',
          es: 'Quiere generar ingresos de alquiler',
          ru: 'Хотите получать доходы от аренды',
          zh: '想要产生租金收入',
          hi: 'किराये की आय उत्पन्न करना चाहते हैं'
        }
      ],
      'lease-rental-based-lending': [
        {
          en: 'Are a first-time home buyer',
          es: 'Eres un comprador de casa por primera vez',
          ru: 'Покупаете дом впервые',
          zh: '您是首次购房者',
          hi: 'आप पहली बार घर खरीदने वाले हैं'
        },
        {
          en: 'Want a long-term property investment',
          es: 'Quiere una inversión inmobiliaria a largo plazo',
          ru: 'Хотите долгосрочную инвестицию в недвижимость',
          zh: '想要长期房地产投资',
          hi: 'लंबी अवधि की संपत्ति निवेश चाहते हैं'
        },
        {
          en: 'Prefer stable monthly payments that never change',
          es: 'Prefiere pagos mensuales estables que nunca cambien',
          ru: 'Предпочитаете стабильные ежемесячные платежи, которые никогда не меняются',
          zh: '更喜欢永不变化的稳定月付款',
          hi: 'स्थिर मासिक भुगतान पसंद करते हैं जो कभी नहीं बदलते'
        }
      ],
      'islamic-murabaha-ijara': [
        {
          en: 'Prefer Sharia-compliant financing',
          es: 'Prefiere financiamiento conforme a la Sharia',
          ru: 'Предпочитаете финансирование в соответствии с шариатом',
          zh: '更喜欢符合伊斯兰教法的融资',
          hi: 'शरिया-अनुरूप वित्तपोषण पसंद करते हैं'
        },
        {
          en: 'Want interest-free property financing',
          es: 'Quiere financiamiento de propiedad sin intereses',
          ru: 'Хотите беспроцентное финансирование недвижимости',
          zh: '想要无息房产融资',
          hi: 'ब्याज मुक्त संपत्ति वित्तपोषण चाहते हैं'
        },
        {
          en: 'Seek ethical investment options',
          es: 'Busca opciones de inversión ética',
          ru: 'Ищете этичные инвестиционные варианты',
          zh: '寻求道德投资选择',
          hi: 'नैतिक निवेश विकल्प की तलाश में हैं'
        }
      ],
      'off-plan-financing': [
        {
          en: 'Want to buy property before construction completion',
          es: 'Quiere comprar propiedad antes de completar la construcción',
          ru: 'Хотите купить недвижимость до завершения строительства',
          zh: '想要在建筑完工前购买房产',
          hi: 'निर्माण पूरा होने से पहले संपत्ति खरीदना चाहते हैं'
        },
        {
          en: 'Looking for potentially lower prices',
          es: 'Busca precios potencialmente más bajos',
          ru: 'Ищете потенциально более низкие цены',
          zh: '寻找潜在的较低价格',
          hi: 'संभावित रूप से कम कीमतों की तलाश में हैं'
        },
        {
          en: 'Comfortable with construction timeline risks',
          es: 'Cómodo con los riesgos del cronograma de construcción',
          ru: 'Комфортно относитесь к рискам сроков строительства',
          zh: '对建设时间表风险感到舒适',
          hi: 'निर्माण समयसीमा जोखिमों के साथ सहज हैं'
        }
      ],
      'seller-financing': [
        {
          en: 'Have difficulty qualifying for traditional mortgage',
          es: 'Tiene dificultades para calificar para una hipoteca tradicional',
          ru: 'Есть трудности с квалификацией для традиционной ипотеки',
          zh: '难以获得传统抵押贷款资格',
          hi: 'पारंपरिक गिरवी के लिए योग्यता में कठिनाई है'
        },
        {
          en: 'Want faster closing process',
          es: 'Quiere un proceso de cierre más rápido',
          ru: 'Хотите более быстрый процесс закрытия',
          zh: '希望更快的结算流程',
          hi: 'तेज़ बंद होने की प्रक्रिया चाहते हैं'
        },
        {
          en: 'Need flexible terms and conditions',
          es: 'Necesita términos y condiciones flexibles',
          ru: 'Нужны гибкие условия',
          zh: '需要灵活的条款和条件',
          hi: 'लचीली शर्तों और नियमों की आवश्यकता है'
        }
      ],
      'lombard-loan': [
        {
          en: 'Have substantial investment portfolio',
          es: 'Tiene una cartera de inversiones sustancial',
          ru: 'Имеете существенный инвестиционный портфель',
          zh: '拥有大量投资组合',
          hi: 'पर्याप्त निवेश पोर्टफोलियो है'
        },
        {
          en: 'Want to leverage securities for property purchase',
          es: 'Quiere aprovechar valores para compra de propiedad',
          ru: 'Хотите использовать ценные бумаги для покупки недвижимости',
          zh: '希望利用证券购买房产',
          hi: 'संपत्ति खरीद के लिए प्रतिभूतियों का लाभ उठाना चाहते हैं'
        },
        {
          en: 'Prefer not to liquidate investments',
          es: 'Prefiere no liquidar inversiones',
          ru: 'Предпочитаете не ликвидировать инвестиции',
          zh: '更愿意不清算投资',
          hi: 'निवेश को समाप्त नहीं करना पसंद करते हैं'
        }
      ],
      'bridge-mezzanine': [
        {
          en: 'Need short-term financing solution',
          es: 'Necesita solución de financiamiento a corto plazo',
          ru: 'Нужно краткосрочное финансовое решение',
          zh: '需要短期融资解决方案',
          hi: 'अल्पकालिक वित्तपोषण समाधान की आवश्यकता है'
        },
        {
          en: 'Buying before selling current property',
          es: 'Comprando antes de vender la propiedad actual',
          ru: 'Покупаете до продажи текущей недвижимости',
          zh: '在出售当前房产之前购买',
          hi: 'वर्तमान संपत्ति बेचने से पहले खरीदारी'
        },
        {
          en: 'Need quick access to capital',
          es: 'Necesita acceso rápido al capital',
          ru: 'Нужен быстрый доступ к капиталу',
          zh: '需要快速获得资本',
          hi: 'पूंजी तक त्वरित पहुंच की आवश्यकता है'
        }
      ]
    };

    // Seed Categories
    const categories = [
      {
        slug: 'mortgage-financing',
        types: [
          {
            slug: 'fixed-residential',
          },
          {
            slug: 'variable-residential',
          },
          {
            slug: 'commercial-mortgage',
          },
          {
            slug: 'lease-rental-based-lending',
          }
        ]
      },
      {
        slug: 'others-financing',
        types: [
          {
            slug: 'off-plan-financing',
          },
          {
            slug: 'seller-financing',
          },
          {
            slug: 'lombard-loan',
          },
          {
            slug: 'bridge-mezzanine',
          },
          {
            slug: 'islamic-murabaha-ijara',
          }
        ]
      }
    ];

    // Get available languages using repository
    const languages = await findActiveLanguages();

    // Create language code to ID mapping
    const langCodeToId: { [key: string]: string } = {};
    languages.forEach((lang: any) => {
      langCodeToId[lang.code] = lang.id;
    });

    for (const categoryData of categories) {
      // Use UUID for categories
      const categoryId = categoryUUIDs[categoryData.slug];
      let category = await findOneFinancingCategory({
        where: { slug: categoryData.slug }
      });

      if (!category) {
        category = await createFinancingCategory({
          id: categoryId,
          slug: categoryData.slug,
          is_active: true
        });
        console.log(`\x1b[32m✓ Created category: ${categoryData.slug} (${categoryId})\x1b[0m`);
      } else {
        // Update existing category
        await updateFinancingCategory(
          { is_active: true, slug: categoryData.slug },
          { where: { slug: categoryData.slug } }
        );
        console.log(`\x1b[33m→ Updated existing category: ${categoryData.slug} (${category.id})\x1b[0m`);
      }

      // Seed category translations
      for (const langCode of ['en', 'es', 'ru', 'zh', 'hi']) {
        if (!langCodeToId[langCode]) {
          console.log(`\x1b[31m✗ Language ${langCode} not found in database\x1b[0m`);
          continue;
        }

        let translation = await findOneFinancingCategoryLang({
          where: {
            financing_category_id: category.id,
            lang_id: langCodeToId[langCode]
          }
        });

        if (!translation) {
          translation = await createFinancingCategoryLang({
            financing_category_id: category.id,
            lang_id: langCodeToId[langCode],
            title: categoryTranslations[categoryData.slug][langCode]
          });
          console.log(`\x1b[32m  ✓ Created category translation: ${langCode} - ${categoryTranslations[categoryData.slug][langCode]}\x1b[0m`);
        } else {
          // Update existing translation
          await updateFinancingCategoryLang(
            { title: categoryTranslations[categoryData.slug][langCode] },
            {
              where: {
                financing_category_id: category.id,
                lang_id: langCodeToId[langCode]
              }
            }
          );
          console.log(`\x1b[33m  → Updated category translation: ${langCode} - ${categoryTranslations[categoryData.slug][langCode]}\x1b[0m`);
        }
      }

      // Seed Types for this category
      for (const typeData of categoryData.types) {
        // Use UUID for types
        const typeId = typeUUIDs[typeData.slug];
        let type = await findOneFinancingType({
          where: { slug: typeData.slug }
        });

        if (!type) {
          type = await createFinancingType({
            id: typeId,
            financing_category_id: category.id,
            slug: typeData.slug,
            is_active: true
          });
          console.log(`\x1b[32m  ✓ Created type: ${typeData.slug} (${typeId})\x1b[0m`);
        } else {
          // Update existing type
          await updateFinancingType(
            {
              financing_category_id: category.id,
              slug: typeData.slug,
              is_active: true
            },
            { where: { slug: typeData.slug } }
          );
          console.log(`\x1b[33m  → Updated existing type: ${typeData.slug} (${type.id})\x1b[0m`);
        }

        // Seed type translations
        for (const langCode of ['en', 'es', 'ru', 'zh', 'hi']) {
          if (!langCodeToId[langCode]) {
            continue;
          }

          let translation = await findOneFinancingTypeLang({
            where: {
              financing_type_id: type.id,
              lang_id: langCodeToId[langCode]
            }
          });

          if (!translation) {
            translation = await createFinancingTypeLang({
              financing_type_id: type.id,
              lang_id: langCodeToId[langCode],
              title: typeTranslations[typeData.slug][langCode].name,
              description: typeTranslations[typeData.slug][langCode].description
            });
            console.log(`\x1b[32m    ✓ Created type translation: ${langCode} - ${typeTranslations[typeData.slug][langCode].name}\x1b[0m`);
          } else {
            // Update existing translation
            await updateFinancingTypeLang(
              {
                title: typeTranslations[typeData.slug][langCode].name,
                description: typeTranslations[typeData.slug][langCode].description
              },
              {
                where: {
                  financing_type_id: type.id,
                  lang_id: langCodeToId[langCode]
                }
              }
            );
            console.log(`\x1b[33m    → Updated type translation: ${langCode} - ${typeTranslations[typeData.slug][langCode].name}\x1b[0m`);
          }
        }

        // Seed features for this type
        if (typeFeatures[typeData.slug]) {
          for (let i = 0; i < typeFeatures[typeData.slug].length; i++) {
            const featureData = typeFeatures[typeData.slug][i];

            let feature = await findOneFinancingFeature({
              where: {
                financing_type_id: type.id,
                sort_order: i
              }
            });

            if (!feature) {
              feature = await createFinancingFeature({
                financing_type_id: type.id,
                sort_order: i
              });
              console.log(`\x1b[32m    ✓ Created feature for ${typeData.slug} (order: ${i})\x1b[0m`);
            } else {
              console.log(`\x1b[33m    → Feature already exists for ${typeData.slug} (order: ${i})\x1b[0m`);
            }

            // Seed feature translations
            for (const langCode of ['en', 'es', 'ru', 'zh', 'hi']) {
              if (!langCodeToId[langCode]) {
                continue;
              }

              let featureTranslation = await findOneFinancingFeatureLang({
                where: {
                  financing_feature_id: feature.id,
                  lang_id: langCodeToId[langCode]
                }
              });

              if (!featureTranslation) {
                featureTranslation = await createFinancingFeatureLang({
                  financing_feature_id: feature.id,
                  lang_id: langCodeToId[langCode],
                  feature_text: featureData[langCode]
                });
                console.log(`\x1b[32m      ✓ Created feature translation: ${langCode} - ${featureData[langCode]}\x1b[0m`);
              } else {
                // Update existing feature translation
                await updateFinancingFeatureLang(
                  { feature_text: featureData[langCode] },
                  {
                    where: {
                      financing_feature_id: feature.id,
                      lang_id: langCodeToId[langCode]
                    }
                  }
                );
                console.log(`\x1b[33m      → Updated feature translation: ${langCode} - ${featureData[langCode]}\x1b[0m`);
              }
            }
          }
        }
      }
    }

    console.log("\x1b[36m✓ Financing seeding completed\x1b[0m");
  } catch (error) {
    console.error("\x1b[31m✗ Error seeding financing:\x1b[0m", error);
    throw error;
  }
};