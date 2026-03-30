import { db } from "../models";
import {
  createAdvisor,
  findOneAdvisor,
  updateAdvisor,
} from "../repositories/AdvisorsRepository";
import {
  bulkCreateAdvisorTranslations,
  deleteAdvisorTranslation,
} from "../repositories/AdvisorTranslationsRepository";
import { findOneLanguage } from "../repositories/LanguageRepository";

export const seedAdvisors = async () => {
  const t = await (db.sequelize as any).transaction();
  try {
    console.log("\x1b[36m👥 Seeding advisors...\x1b[0m");

    // Fetch language IDs by code
    const langMap: Record<string, string> = {};
    const langCodes = ["en", "es", "hi", "ru", "zh"];
    for (const code of langCodes) {
      const lang = await findOneLanguage({ where: { code }, transaction: t });
      if (lang) {
        langMap[code] = lang.id;
      }
    }

    const advisors = [
      {
        id: "770e8400-e29b-41d4-a716-446655440000",
        full_name: "Sarah Al-Mansouri",
        typical_response_sla: "2 hours",
        avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
        is_active: true,
        translations: [
          {
            language_code: "en",
            name: "Sarah Al-Mansouri",
            title: "Senior Mortgage Advisor",
            headline_kpi: "500+ families helped | 15 years experience",
            bio: "Sarah specializes in residential mortgages and has helped over 500 families secure their dream homes.",
          },
          {
            language_code: "es",
            name: "Sarah Al-Mansouri",
            title: "Asesora Hipotecaria Senior",
            headline_kpi:
              "Ayudó a más de 500 familias | 15 años de experiencia",
            bio: "Sarah se especializa en hipotecas residenciales y ha ayudado a más de 500 familias a conseguir la casa de sus sueños.",
          },
          {
            language_code: "hi",
            name: "सारा अल-मंसूरी",
            title: "सीनियर मॉर्गेज सलाहकार",
            headline_kpi: "500+ परिवारों की मदद | 15 वर्षों का अनुभव",
            bio: "सारा आवासीय मॉर्गेज में विशेषज्ञ हैं और 500 से अधिक परिवारों को उनका सपना घर दिलाने में मदद कर चुकी हैं।",
          },
          {
            language_code: "ru",
            name: "Сара Аль-Мансури",
            title: "Старший ипотечный консультант",
            headline_kpi: "Помогла 500+ семьям | 15 лет опыта",
            bio: "Сара специализируется на жилищных ипотечных кредитах и помогла сотням семей приобрести жильё мечты.",
          },
          {
            language_code: "zh",
            name: "萨拉·曼苏里",
            title: "资深房贷顾问",
            headline_kpi: "已帮助500+个家庭｜15年经验",
            bio: "Sarah 专注于住宅房贷，已帮助500多个家庭实现安家梦想。",
          },
        ],
      },
      {
        id: "770e8400-e29b-41d4-a716-446655440001",
        full_name: "Ahmed Hassan",
        typical_response_sla: "4 hours",
        avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed",
        is_active: true,
        translations: [
          {
            language_code: "en",
            name: "Ahmed Hassan",
            title: "Commercial Financing Specialist",
            headline_kpi: "AED 2B+ financed | Commercial expert",
            bio: "Ahmed is an expert in commercial financing with extensive experience in large-scale projects.",
          },
          {
            language_code: "es",
            name: "Ahmed Hassan",
            title: "Especialista en Financiamiento Comercial",
            headline_kpi: "AED 2B+ financiados | Experto comercial",
            bio: "Ahmed es un experto en financiamiento comercial con amplia experiencia en proyectos a gran escala.",
          },
          {
            language_code: "hi",
            name: "अहमद हसन",
            title: "कॉमर्शियल फाइनेंसिंग विशेषज्ञ",
            headline_kpi: "AED 2B+ वित्तपोषित | वाणिज्यिक विशेषज्ञ",
            bio: "अहमद कॉमर्शियल फाइनेंसिंग के विशेषज्ञ हैं और बड़े प्रोजेक्ट्स में व्यापक अनुभव रखते हैं।",
          },
          {
            language_code: "ru",
            name: "Ахмед Хасан",
            title: "Специалист по коммерческому финансированию",
            headline_kpi:
              "Более AED 2B профинансировано | Эксперт по коммерции",
            bio: "Ахмед — эксперт в коммерческом финансировании с большим опытом в масштабных проектах.",
          },
          {
            language_code: "zh",
            name: "艾哈迈德·哈桑",
            title: "商业融资专家",
            headline_kpi: "融资额超AED 20亿｜商业领域专家",
            bio: "Ahmed 擅长商业融资，拥有大型项目的丰富实战经验。",
          },
        ],
      },
      {
        id: "770e8400-e29b-41d4-a716-446655440002",
        full_name: "Maria Rodriguez",
        typical_response_sla: "3 hours",
        avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Maria",
        is_active: true,
        translations: [
          {
            language_code: "en",
            name: "Maria Rodriguez",
            title: "Investment Property Advisor",
            headline_kpi: "300+ investors served | DSCR specialist",
            bio: "Maria specializes in investment properties and DSCR loans for real estate investors.",
          },
          {
            language_code: "es",
            name: "Maria Rodriguez",
            title: "Asesora de Propiedades de Inversión",
            headline_kpi: "Más de 300 inversores atendidos | Especialista DSCR",
            bio: "Maria se especializa en propiedades de inversión y préstamos DSCR para inversores inmobiliarios.",
          },
          {
            language_code: "hi",
            name: "मारिया रॉड्रिगेज़",
            title: "इन्वेस्टमेंट प्रॉपर्टी सलाहकार",
            headline_kpi: "300+ निवेशकों की सेवा | DSCR विशेषज्ञ",
            bio: "मारिया निवेश संपत्तियों और रियल एस्टेट निवेशकों के लिए DSCR लोन में विशेषज्ञ हैं।",
          },
          {
            language_code: "ru",
            name: "Мария Родригес",
            title: "Консультант по инвестиционной недвижимости",
            headline_kpi: "300+ инвесторов | Специалист по DSCR",
            bio: "Мария специализируется на инвестиционной недвижимости и кредитах DSCR для инвесторов.",
          },
          {
            language_code: "zh",
            name: "玛丽亚·罗德里格斯",
            title: "投资型房产顾问",
            headline_kpi: "服务300+位投资人｜DSCR 贷款专家",
            bio: "Maria 专注于投资型房产及面向投资者的 DSCR 贷款方案。",
          },
        ],
      },
      {
        id: "770e8400-e29b-41d4-a716-446655440003",
        full_name: "Raj Kumar",
        typical_response_sla: "6 hours",
        avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Raj",
        is_active: true,
        translations: [
          {
            language_code: "en",
            name: "Raj Kumar",
            title: "Off-Plan Financing Expert",
            headline_kpi: "200+ off-plan deals | Developer relationships",
            bio: "Raj specializes in off-plan property financing with strong developer relationships.",
          },
          {
            language_code: "es",
            name: "Raj Kumar",
            title: "Experto en Financiamiento Sobre Plano",
            headline_kpi:
              "Más de 200 operaciones sobre plano | Relaciones con desarrolladores",
            bio: "Raj se especializa en financiamiento de propiedades sobre plano con sólidas relaciones con desarrolladores.",
          },
          {
            language_code: "hi",
            name: "राज कुमार",
            title: "ऑफ-प्लान फाइनेंसिंग विशेषज्ञ",
            headline_kpi: "200+ ऑफ-प्लान डील्स | डेवलपर संबंध",
            bio: "राज ऑफ-प्लान प्रॉपर्टी फाइनेंसिंग में विशेषज्ञ हैं और डेवलपर्स के साथ मजबूत संबंध रखते हैं।",
          },
          {
            language_code: "ru",
            name: "Радж Кумар",
            title: "Эксперт по финансированию строящегося жилья",
            headline_kpi: "200+ сделок off-plan | Связи с застройщиками",
            bio: "Радж специализируется на финансировании недвижимости на этапе строительства и тесно сотрудничает с девелоперами.",
          },
          {
            language_code: "zh",
            name: "拉吉·库马尔",
            title: "期房融资专家",
            headline_kpi: "完成200+期房交易｜深厚开发商关系",
            bio: "Raj 专注期房融资，与多家开发商保持紧密合作关系。",
          },
        ],
      },
      {
        id: "770e8400-e29b-41d4-a716-446655440004",
        full_name: "Elena Petrova",
        typical_response_sla: "24 hours",
        avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Elena",
        is_active: true,
        translations: [
          {
            language_code: "en",
            name: "Elena Petrova",
            title: "Wealth Management Advisor",
            headline_kpi: "HNW clients | Securities & Lombard loans",
            bio: "Elena works with high-net-worth clients on securities and Lombard loans.",
          },
          {
            language_code: "es",
            name: "Elena Petrova",
            title: "Asesora de Gestión Patrimonial",
            headline_kpi:
              "Clientes de alto patrimonio | Préstamos de valores y Lombard",
            bio: "Elena trabaja con clientes de alto patrimonio neto en valores y préstamos Lombard.",
          },
          {
            language_code: "hi",
            name: "एलेना पेत्रोवा",
            title: "वेल्थ मैनेजमेंट सलाहकार",
            headline_kpi:
              "उच्च निवल मूल्य वाले क्लाइंट | सिक्योरिटीज व लोम्बार्ड लोन",
            bio: "एलेना उच्च निवल मूल्य वाले ग्राहकों के साथ सिक्योरिटीज और लोम्बार्ड लोन पर काम करती हैं।",
          },
          {
            language_code: "ru",
            name: "Елена Петрова",
            title: "Консультант по управлению капиталом",
            headline_kpi: "Клиенты HNW | Ценные бумаги и кредиты Lombard",
            bio: "Елена работает с состоятельными клиентами по вопросам ценных бумаг и ломбардных кредитов.",
          },
          {
            language_code: "zh",
            name: "艾琳娜·彼得罗娃",
            title: "财富管理顾问",
            headline_kpi: "高净值客户｜证券与 Lombard 贷款",
            bio: "Elena 服务高净值客户，专注证券抵押与 Lombard 贷款。",
          },
        ],
      },
      {
        id: "770e8400-e29b-41d4-a716-446655440005",
        full_name: "David Chen",
        typical_response_sla: "1 hour",
        avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=David",
        is_active: true,
        translations: [
          {
            language_code: "en",
            name: "David Chen",
            title: "First-Time Buyer Specialist",
            headline_kpi: "400+ first-time buyers | Residential focus",
            bio: "David helps first-time buyers navigate the mortgage process with ease.",
          },
          {
            language_code: "es",
            name: "David Chen",
            title: "Especialista en Primeros Compradores",
            headline_kpi:
              "Más de 400 compradores primerizos | Enfoque residencial",
            bio: "David ayuda a los compradores primerizos a navegar el proceso hipotecario con facilidad.",
          },
          {
            language_code: "hi",
            name: "डेविड चेन",
            title: "फ़र्स्ट-टाइम बायर विशेषज्ञ",
            headline_kpi: "400+ प्रथम खरीदार | आवासीय फोकस",
            bio: "डेविड प्रथम घर खरीदने वालों को मॉर्गेज प्रक्रिया आसानी से पूरी करने में मदद करते हैं।",
          },
          {
            language_code: "ru",
            name: "Дэвид Чен",
            title: "Специалист по первым покупателям",
            headline_kpi: "400+ первых покупателей | Жилой сегмент",
            bio: "Дэвид помогает покупателям первой недвижимости уверенно пройти ипотечный процесс.",
          },
          {
            language_code: "zh",
            name: "陈大卫",
            title: "首次购房顾问",
            headline_kpi: "已协助400+首购客户｜专注住宅按揭",
            bio: "David 帮助首次购房者顺利完成房贷流程。",
          },
        ],
      },
      {
        id: "770e8400-e29b-41d4-a716-446655440006",
        full_name: "Fatima Al-Zarooni",
        typical_response_sla: "12 hours",
        avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Fatima",
        is_active: true,
        translations: [
          {
            language_code: "en",
            name: "Fatima Al-Zarooni",
            title: "Bridge & Mezzanine Financing",
            headline_kpi: "Fast approvals | Complex structures",
            bio: "Fatima specializes in bridge and mezzanine financing for complex financial structures.",
          },
          {
            language_code: "es",
            name: "Fatima Al-Zarooni",
            title: "Financiamiento Puente y Mezzanine",
            headline_kpi: "Aprobaciones rápidas | Estructuras complejas",
            bio: "Fatima se especializa en financiamiento puente y mezzanine para estructuras financieras complejas.",
          },
          {
            language_code: "hi",
            name: "फ़ातिमा अल-ज़रूनी",
            title: "ब्रिज व मेज़ानाइन फाइनेंसिंग विशेषज्ञ",
            headline_kpi: "तेज़ अनुमोदन | जटिल संरचनाएँ",
            bio: "फ़ातिमा जटिल वित्तीय संरचनाओं के लिए ब्रिज और मेज़ानाइन फाइनेंसिंग में विशेषज्ञ हैं।",
          },
          {
            language_code: "ru",
            name: "Фатима Аль-Заруни",
            title: "Эксперт по bridge и mezzanine финансированию",
            headline_kpi: "Быстрые одобрения | Сложные структуры",
            bio: "Фатима специализируется на bridge- и mezzanine-финансировании для сложных финансовых структур.",
          },
          {
            language_code: "zh",
            name: "法蒂玛·扎鲁尼",
            title: "过桥与夹层融资专家",
            headline_kpi: "审批快速｜擅长复杂结构",
            bio: "Fatima 专注过桥与夹层融资，擅长处理复杂的融资结构。",
          },
        ],
      },
    ];

    for (const advisor of advisors) {
      const { translations, ...advisorData } = advisor;

      const existing = await findOneAdvisor({
        where: { id: advisor.id },
        transaction: t,
      });

      if (existing) {
        await updateAdvisor(
          {
            full_name: advisorData.full_name,
            typical_response_sla: advisorData.typical_response_sla,
            avatar_url: advisorData.avatar_url,
            is_active: advisorData.is_active,
          },
          {
            where: { id: advisor.id },
            transaction: t,
          }
        );

        console.log(`\x1b[33m→ Updated advisor: ${advisor.full_name}\x1b[0m`);
      } else {
        await createAdvisor({ ...advisorData }, { transaction: t });

        console.log(`\x1b[32m✓ Created advisor: ${advisor.full_name}\x1b[0m`);
      }

      // Clear and re-create translations for idempotency
      await deleteAdvisorTranslation({
        where: { advisor_id: advisor.id },
        transaction: t,
      });

      if (translations && translations.length > 0) {
        const translationData = translations.map((trans: any) => ({
          advisor_id: advisor.id,
          lang_id: langMap[trans.language_code],
          name: trans.name,
          title: trans.title,
          headline_kpi: trans.headline_kpi,
          bio: trans.bio,
        }));

        await bulkCreateAdvisorTranslations(translationData, {
          transaction: t,
        });

        console.log(
          `\x1b[36m  → Added ${translations.length} translations for ${advisor.full_name}\x1b[0m`
        );
      }
    }

    await t.commit();
    console.log("\x1b[36m✓ Advisors seeding completed\x1b[0m");
  } catch (error) {
    await t.rollback();
    console.error("\x1b[31m✗ Error seeding advisors:\x1b[0m", error);
    throw error;
  }
};
