import { db } from "../models";
import {
  createDocumentType,
  findOneDocumentType,
  updateDocumentType,
} from "../repositories/DocumentTypesRepository";
import {
  createDocumentTypeTranslation,
  findOneDocumentTypeTranslation,
  updateDocumentTypeTranslation,
} from "../repositories/DocumentTypeTranslationsRepository";
import { findOneLanguage } from "../repositories/LanguageRepository";

export const seedDocumentTypes = async () => {
  const t = await (db.sequelize as any).transaction();
  try {
    console.log(
      "\x1b[36m📄 Seeding document types with translations...\x1b[0m"
    );

    // Fetch language IDs by code
    const langMap: Record<string, string> = {};
    const langCodes = ["en", "es", "ru", "zh", "hi"];
    for (const code of langCodes) {
      const lang = await findOneLanguage({ where: { code }, transaction: t });
      if (lang) {
        langMap[code] = lang.id;
      }
    }

    const documentTypes = [
      {
        code: "PASSPORT",
        category: "IDENTITY",
        icon: "passport",
        translations: {
          en: {
            name: "Passport (Copy)",
            description: "Valid passport copy",
            help_text: "Please upload a clear copy of your valid passport",
          },
          es: {
            name: "Pasaporte (Copia)",
            description: "Copia de pasaporte válido",
            help_text:
              "Por favor, cargue una copia clara de su pasaporte válido",
          },
          ru: {
            name: "Паспорт (Копия)",
            description: "Копия действующего паспорта",
            help_text:
              "Пожалуйста, загрузите четкую копию вашего действующего паспорта",
          },
          zh: {
            name: "护照（复印件）",
            description: "有效护照复印件",
            help_text: "请上传您有效护照的清晰复印件",
          },
          hi: {
            name: "पासपोर्ट (प्रति)",
            description: "वैध पासपोर्ट की प्रति",
            help_text: "कृपया अपने वैध पासपोर्ट की स्पष्ट प्रति अपलोड करें",
          },
        },
      },
      {
        code: "PROOF_ADDRESS",
        category: "IDENTITY",
        icon: "home",
        translations: {
          en: {
            name: "Proof of Address",
            description: "Utility bill ≤3 months or tenancy contract",
            help_text:
              "Recent utility bill (DEWA, Etisalat, etc.) or current tenancy agreement",
          },
          es: {
            name: "Comprobante de domicilio",
            description: "Factura de servicios ≤3 meses o contrato de alquiler",
            help_text:
              "Factura reciente de servicios públicos (DEWA, Etisalat, etc.) o contrato de alquiler vigente",
          },
          ru: {
            name: "Подтверждение адреса",
            description:
              "Счет за коммунальные услуги ≤3 месяца или договор аренды",
            help_text:
              "Недавний счет за коммунальные услуги (DEWA, Etisalat и т.д.) или текущий договор аренды",
          },
          zh: {
            name: "地址证明",
            description: "≤3个月的水电费账单或租赁合同",
            help_text: "最近的水电费账单（DEWA、Etisalat等）或当前的租赁协议",
          },
          hi: {
            name: "पते का प्रमाण",
            description: "≤3 महीने का उपयोगिता बिल या किरायेदारी अनुबंध",
            help_text:
              "हाल का उपयोगिता बिल (DEWA, Etisalat, आदि) या वर्तमान किरायेदारी समझौता",
          },
        },
      },
      {
        code: "PAYSLIP",
        category: "INCOME",
        icon: "receipt",
        translations: {
          en: {
            name: "Payslip",
            description: "Recent salary slip",
            help_text:
              "Last 3 months consecutive payslips showing salary breakdown",
          },
          es: {
            name: "Nómina",
            description: "Recibo de salario reciente",
            help_text:
              "Últimas 3 nóminas consecutivas mostrando el desglose del salario",
          },
          ru: {
            name: "Расчетный листок",
            description: "Недавняя зарплатная ведомость",
            help_text:
              "Последние 3 последовательных платежных ведомости с разбивкой зарплаты",
          },
          zh: {
            name: "工资单",
            description: "最近的工资单",
            help_text: "最近连续3个月的工资单，显示工资明细",
          },
          hi: {
            name: "वेतन पर्ची",
            description: "हाल की वेतन पर्ची",
            help_text:
              "पिछले 3 महीने की लगातार वेतन पर्चियां जो वेतन विवरण दिखाती हैं",
          },
        },
      },
      {
        code: "HR_LETTER",
        category: "INCOME",
        icon: "briefcase",
        translations: {
          en: {
            name: "HR Letter / Salary Certificate",
            description: "Employment confirmation from HR",
            help_text:
              "Official letter from HR confirming employment, position, and salary details",
          },
          es: {
            name: "Carta de RRHH / Certificado de salario",
            description: "Confirmación de empleo de RRHH",
            help_text:
              "Carta oficial de RRHH confirmando empleo, puesto y detalles salariales",
          },
          ru: {
            name: "Письмо от HR / Справка о зарплате",
            description: "Подтверждение трудоустройства от HR",
            help_text:
              "Официальное письмо от HR с подтверждением трудоустройства, должности и зарплаты",
          },
          zh: {
            name: "人力资源信函 / 工资证明",
            description: "人力资源部门的就业确认",
            help_text: "人力资源部门的官方信函，确认就业、职位和工资详情",
          },
          hi: {
            name: "HR पत्र / वेतन प्रमाणपत्र",
            description: "HR से रोजगार की पुष्टि",
            help_text:
              "HR से आधिकारिक पत्र जो रोजगार, पद और वेतन विवरण की पुष्टि करता है",
          },
        },
      },
      {
        code: "BANK_STMT_3M",
        category: "FINANCIAL",
        icon: "bank",
        translations: {
          en: {
            name: "Bank Statements (3 months)",
            description: "Last 3 months bank statements",
            help_text:
              "Last 3 months consecutive bank statements showing salary credits",
          },
          es: {
            name: "Estados de cuenta bancarios (3 meses)",
            description: "Últimos 3 meses de extractos bancarios",
            help_text:
              "Últimos 3 meses consecutivos de extractos bancarios mostrando créditos salariales",
          },
          ru: {
            name: "Банковские выписки (3 месяца)",
            description: "Выписки за последние 3 месяца",
            help_text:
              "Выписки за последние 3 месяца с зарплатными поступлениями",
          },
          zh: {
            name: "银行对账单（3个月）",
            description: "最近3个月的银行对账单",
            help_text: "最近连续3个月的银行对账单，显示工资入账",
          },
          hi: {
            name: "बैंक स्टेटमेंट (3 महीने)",
            description: "पिछले 3 महीने के बैंक स्टेटमेंट",
            help_text:
              "पिछले 3 महीने के लगातार बैंक स्टेटमेंट जो वेतन जमा दिखाते हैं",
          },
        },
      },
      {
        code: "BANK_STMT_12M",
        category: "FINANCIAL",
        icon: "bank",
        translations: {
          en: {
            name: "Bank Statements (12 months)",
            description: "Last 12 months bank statements",
            help_text:
              "Complete bank statements for the last 12 months showing all transactions",
          },
          es: {
            name: "Estados de cuenta bancarios (12 meses)",
            description: "Últimos 12 meses de extractos bancarios",
            help_text:
              "Extractos bancarios completos de los últimos 12 meses mostrando todas las transacciones",
          },
          ru: {
            name: "Банковские выписки (12 месяцев)",
            description: "Выписки за последние 12 месяцев",
            help_text:
              "Полные банковские выписки за последние 12 месяцев со всеми транзакциями",
          },
          zh: {
            name: "银行对账单（12个月）",
            description: "最近12个月的银行对账单",
            help_text: "最近12个月的完整银行对账单，显示所有交易",
          },
          hi: {
            name: "बैंक स्टेटमेंट (12 महीने)",
            description: "पिछले 12 महीने के बैंक स्टेटमेंट",
            help_text:
              "पिछले 12 महीने के पूर्ण बैंक स्टेटमेंट जो सभी लेनदेन दिखाते हैं",
          },
        },
      },
      {
        code: "AUDITED_FINANCIALS_2Y",
        category: "FINANCIAL",
        icon: "chart",
        translations: {
          en: {
            name: "Audited Financial Statements (2 years)",
            description: "Audited accounts signed by external auditor",
            help_text:
              "Complete audited financials for last 2 years with auditor signature and stamp",
          },
          es: {
            name: "Estados financieros auditados (2 años)",
            description: "Cuentas auditadas firmadas por auditor externo",
            help_text:
              "Estados financieros auditados completos de los últimos 2 años con firma y sello del auditor",
          },
          ru: {
            name: "Аудированная финансовая отчетность (2 года)",
            description: "Проверенные счета с подписью внешнего аудитора",
            help_text:
              "Полная аудированная отчетность за последние 2 года с подписью и печатью аудитора",
          },
          zh: {
            name: "经审计的财务报表（2年）",
            description: "由外部审计师签署的审计账目",
            help_text: "最近2年的完整审计财务报表，带有审计师签名和印章",
          },
          hi: {
            name: "लेखा परीक्षित वित्तीय विवरण (2 वर्ष)",
            description:
              "बाहरी लेखा परीक्षक द्वारा हस्ताक्षरित लेखा परीक्षित खाते",
            help_text:
              "पिछले 2 वर्षों के लिए लेखा परीक्षक के हस्ताक्षर और मुहर के साथ पूर्ण लेखा परीक्षित वित्तीय विवरण",
          },
        },
      },
      {
        code: "CPA_LETTER",
        category: "FINANCIAL",
        icon: "document-check",
        translations: {
          en: {
            name: "CPA Letter",
            description: "Certified Public Accountant letter confirming income",
            help_text:
              "Letter from certified accountant confirming average annual net income and financial status",
          },
          es: {
            name: "Carta de CPA",
            description:
              "Carta de contador público certificado confirmando ingresos",
            help_text:
              "Carta de contador certificado confirmando el ingreso neto anual promedio y estado financiero",
          },
          ru: {
            name: "Письмо от CPA",
            description:
              "Письмо от сертифицированного публичного бухгалтера подтверждающее доход",
            help_text:
              "Письмо от сертифицированного бухгалтера, подтверждающее средний годовой чистый доход и финансовое состояние",
          },
          zh: {
            name: "CPA信函",
            description: "注册会计师确认收入的信函",
            help_text: "注册会计师确认平均年净收入和财务状况的信函",
          },
          hi: {
            name: "CPA पत्र",
            description: "प्रमाणित लोक लेखाकार पत्र आय की पुष्टि करता है",
            help_text:
              "प्रमाणित लेखाकार से औसत वार्षिक शुद्ध आय और वित्तीय स्थिति की पुष्टि करने वाला पत्र",
          },
        },
      },
      {
        code: "CERT_INCORPORATION",
        category: "LEGAL",
        icon: "certificate",
        translations: {
          en: {
            name: "Certificate of Incorporation",
            description: "Company registration certificate",
            help_text:
              "Official certificate of company incorporation from relevant authority",
          },
          es: {
            name: "Certificado de incorporación",
            description: "Certificado de registro de la empresa",
            help_text:
              "Certificado oficial de incorporación de la empresa de la autoridad pertinente",
          },
          ru: {
            name: "Свидетельство о регистрации",
            description: "Свидетельство о регистрации компании",
            help_text:
              "Официальное свидетельство о регистрации компании от соответствующего органа",
          },
          zh: {
            name: "公司注册证书",
            description: "公司注册证书",
            help_text: "来自相关机构的官方公司注册证书",
          },
          hi: {
            name: "निगमन का प्रमाणपत्र",
            description: "कंपनी पंजीकरण प्रमाणपत्र",
            help_text:
              "संबंधित प्राधिकरण से कंपनी निगमन का आधिकारिक प्रमाणपत्र",
          },
        },
      },
      {
        code: "TRADE_LICENSE",
        category: "LEGAL",
        icon: "license",
        translations: {
          en: {
            name: "Trade License",
            description: "Valid business trade license",
            help_text:
              "Current and valid trade license issued by the relevant authority",
          },
          es: {
            name: "Licencia comercial",
            description: "Licencia comercial válida",
            help_text:
              "Licencia comercial actual y válida emitida por la autoridad competente",
          },
          ru: {
            name: "Торговая лицензия",
            description: "Действующая торговая лицензия",
            help_text:
              "Действующая торговая лицензия, выданная соответствующим органом",
          },
          zh: {
            name: "营业执照",
            description: "有效的商业营业执照",
            help_text: "由相关机构颁发的当前有效的营业执照",
          },
          hi: {
            name: "व्यापार लाइसेंस",
            description: "वैध व्यापार लाइसेंस",
            help_text:
              "संबंधित प्राधिकरण द्वारा जारी वर्तमान और वैध व्यापार लाइसेंस",
          },
        },
      },
      {
        code: "UBO_PASSPORT",
        category: "IDENTITY",
        icon: "users",
        translations: {
          en: {
            name: "UBO Passport",
            description: "Passport of Ultimate Beneficial Owner",
            help_text:
              "Valid passport copy of all Ultimate Beneficial Owners (25%+ ownership)",
          },
          es: {
            name: "Pasaporte del UBO",
            description: "Pasaporte del Beneficiario Final",
            help_text:
              "Copia de pasaporte válido de todos los Beneficiarios Finales (≥25% propiedad)",
          },
          ru: {
            name: "Паспорт UBO",
            description: "Паспорт конечного бенефициарного владельца",
            help_text:
              "Копия действующего паспорта всех конечных бенефициарных владельцев (≥25% владения)",
          },
          zh: {
            name: "UBO护照",
            description: "最终受益所有人的护照",
            help_text: "所有最终受益所有人的有效护照复印件（≥25%所有权）",
          },
          hi: {
            name: "UBO पासपोर्ट",
            description: "अंतिम लाभार्थी स्वामी का पासपोर्ट",
            help_text:
              "सभी अंतिम लाभार्थी स्वामियों की वैध पासपोर्ट प्रति (≥25% स्वामित्व)",
          },
        },
      },
      {
        code: "CREDIT_CONSENT",
        category: "LEGAL",
        icon: "checkbox",
        translations: {
          en: {
            name: "Credit Bureau Consent",
            description: "Signed consent for credit check",
            help_text:
              "Signed authorization to pull credit report from Al Etihad Credit Bureau",
          },
          es: {
            name: "Consentimiento de la agencia de crédito",
            description: "Consentimiento firmado para verificación de crédito",
            help_text:
              "Autorización firmada para obtener informe de crédito de Al Etihad Credit Bureau",
          },
          ru: {
            name: "Согласие на проверку кредитной истории",
            description: "Подписанное согласие на проверку кредитной истории",
            help_text:
              "Подписанное разрешение на получение кредитного отчета из Al Etihad Credit Bureau",
          },
          zh: {
            name: "信用局同意书",
            description: "已签署的信用检查同意书",
            help_text: "已签署的从Al Etihad信用局提取信用报告的授权书",
          },
          hi: {
            name: "क्रेडिट ब्यूरो सहमति",
            description: "क्रेडिट जांच के लिए हस्ताक्षरित सहमति",
            help_text:
              "Al Etihad क्रेडिट ब्यूरो से क्रेडिट रिपोर्ट प्राप्त करने के लिए हस्ताक्षरित प्राधिकरण",
          },
        },
      },
      {
        code: "PROOF_FUNDS",
        category: "FINANCIAL",
        icon: "wallet",
        translations: {
          en: {
            name: "Proof of Funds",
            description: "Evidence of available funds",
            help_text:
              "Bank statements or investment account statements showing available funds for down payment",
          },
          es: {
            name: "Prueba de fondos",
            description: "Evidencia de fondos disponibles",
            help_text:
              "Extractos bancarios o de cuentas de inversión que muestren fondos disponibles para el pago inicial",
          },
          ru: {
            name: "Подтверждение наличия средств",
            description: "Доказательство наличия доступных средств",
            help_text:
              "Банковские выписки или выписки по инвестиционным счетам, показывающие доступные средства для первоначального взноса",
          },
          zh: {
            name: "资金证明",
            description: "可用资金的证明",
            help_text: "显示首付可用资金的银行对账单或投资账户对账单",
          },
          hi: {
            name: "धन का प्रमाण",
            description: "उपलब्ध धन का प्रमाण",
            help_text:
              "बैंक स्टेटमेंट या निवेश खाता स्टेटमेंट जो डाउन पेमेंट के लिए उपलब्ध धन दिखाते हैं",
          },
        },
      },
      {
        code: "TENANCY_SCHEDULE",
        category: "PROPERTY",
        icon: "calendar",
        translations: {
          en: {
            name: "Tenancy Schedule",
            description: "Current rental income schedule",
            help_text:
              "Schedule of current tenants with rental amounts and contract dates",
          },
          es: {
            name: "Calendario de arrendamiento",
            description: "Calendario de ingresos por alquiler actual",
            help_text:
              "Calendario de inquilinos actuales con montos de alquiler y fechas de contrato",
          },
          ru: {
            name: "График аренды",
            description: "График текущего дохода от аренды",
            help_text:
              "График текущих арендаторов с суммами аренды и датами контрактов",
          },
          zh: {
            name: "租赁时间表",
            description: "当前租金收入时间表",
            help_text: "当前租户的时间表，包括租金金额和合同日期",
          },
          hi: {
            name: "किरायेदारी अनुसूची",
            description: "वर्तमान किराया आय अनुसूची",
            help_text:
              "किराया राशि और अनुबंध तिथियों के साथ वर्तमान किरायेदारों की अनुसूची",
          },
        },
      },
      {
        code: "DSCR_SPREADSHEET",
        category: "FINANCIAL",
        icon: "spreadsheet",
        translations: {
          en: {
            name: "DSCR Calculation Spreadsheet",
            description: "Debt Service Coverage Ratio calculation",
            help_text:
              "Detailed spreadsheet showing rental income vs mortgage obligations (DSCR ≥ 1.25)",
          },
          es: {
            name: "Hoja de cálculo de DSCR",
            description:
              "Cálculo del índice de cobertura del servicio de la deuda",
            help_text:
              "Hoja de cálculo detallada que muestra ingresos por alquiler vs obligaciones hipotecarias (DSCR ≥ 1.25)",
          },
          ru: {
            name: "Таблица расчета DSCR",
            description: "Расчет коэффициента покрытия долга",
            help_text:
              "Подробная таблица, показывающая доход от аренды в сравнении с ипотечными обязательствами (DSCR ≥ 1.25)",
          },
          zh: {
            name: "DSCR计算电子表格",
            description: "债务偿还覆盖率计算",
            help_text:
              "详细的电子表格，显示租金收入与抵押贷款义务（DSCR ≥ 1.25）",
          },
          hi: {
            name: "DSCR गणना स्प्रेडशीट",
            description: "ऋण सेवा कवरेज अनुपात की गणना",
            help_text:
              "विस्तृत स्प्रेडशीट जो किराया आय बनाम बंधक दायित्व दिखाती है (DSCR ≥ 1.25)",
          },
        },
      },
      {
        code: "SPA_PAYMENT_PLAN",
        category: "PROPERTY",
        icon: "contract",
        translations: {
          en: {
            name: "Sale & Purchase Agreement + Payment Plan",
            description: "Signed SPA with developer payment schedule",
            help_text:
              "Signed Sale & Purchase Agreement and payment plan from the developer",
          },
          es: {
            name: "Acuerdo de compraventa + Plan de pago",
            description:
              "SPA firmado con calendario de pagos del desarrollador",
            help_text:
              "Acuerdo de compraventa firmado y plan de pago del desarrollador",
          },
          ru: {
            name: "Договор купли-продажи + План платежей",
            description: "Подписанный договор с графиком платежей застройщика",
            help_text:
              "Подписанный договор купли-продажи и план платежей от застройщика",
          },
          zh: {
            name: "买卖协议 + 付款计划",
            description: "已签署的带有开发商付款时间表的SPA",
            help_text: "已签署的买卖协议和开发商的付款计划",
          },
          hi: {
            name: "बिक्री और खरीद समझौता + भुगतान योजना",
            description: "डेवलपर भुगतान अनुसूची के साथ हस्ताक्षरित SPA",
            help_text:
              "डेवलपर से हस्ताक्षरित बिक्री और खरीद समझौता और भुगतान योजना",
          },
        },
      },
      {
        code: "SECURITIES_PORTFOLIO",
        category: "FINANCIAL",
        icon: "trending-up",
        translations: {
          en: {
            name: "Securities Portfolio Statement",
            description: "Investment portfolio valuation",
            help_text:
              "Recent statement from brokerage showing securities holdings and current value (< 15 days)",
          },
          es: {
            name: "Declaración de cartera de valores",
            description: "Valoración de cartera de inversiones",
            help_text:
              "Estado reciente de la correduría que muestra tenencias de valores y valor actual (< 15 días)",
          },
          ru: {
            name: "Отчет о портфеле ценных бумаг",
            description: "Оценка инвестиционного портфеля",
            help_text:
              "Недавний отчет от брокера, показывающий ценные бумаги и их текущую стоимость (< 15 дней)",
          },
          zh: {
            name: "证券投资组合报表",
            description: "投资组合估值",
            help_text:
              "来自经纪公司的最新报表，显示证券持有和当前价值（< 15天）",
          },
          hi: {
            name: "प्रतिभूति पोर्टफोलियो स्टेटमेंट",
            description: "निवेश पोर्टफोलियो मूल्यांकन",
            help_text:
              "ब्रोकरेज से हाल का स्टेटमेंट जो प्रतिभूति होल्डिंग्स और वर्तमान मूल्य दिखाता है (< 15 दिन)",
          },
        },
      },
      {
        code: "PLEDGE_AGREEMENT",
        category: "LEGAL",
        icon: "handshake",
        translations: {
          en: {
            name: "Pledge Agreement",
            description: "Securities pledge agreement",
            help_text:
              "Signed agreement to pledge securities as collateral for the financing",
          },
          es: {
            name: "Acuerdo de prenda",
            description: "Acuerdo de prenda de valores",
            help_text:
              "Acuerdo firmado para pignorar valores como garantía del financiamiento",
          },
          ru: {
            name: "Соглашение о залоге",
            description: "Соглашение о залоге ценных бумаг",
            help_text:
              "Подписанное соглашение о залоге ценных бумаг в качестве обеспечения финансирования",
          },
          zh: {
            name: "质押协议",
            description: "证券质押协议",
            help_text: "已签署的将证券作为融资抵押品的协议",
          },
          hi: {
            name: "प्रतिज्ञा समझौता",
            description: "प्रतिभूति प्रतिज्ञा समझौता",
            help_text:
              "वित्तपोषण के लिए संपार्श्विक के रूप में प्रतिभूतियों को गिरवी रखने के लिए हस्ताक्षरित समझौता",
          },
        },
      },
    ];

    let totalCreated = 0;
    let totalUpdated = 0;

    for (const docType of documentTypes) {
      // Create or update document type
      const existing = await findOneDocumentType({
        where: { code: docType.code },
        transaction: t,
      });

      let documentTypeId: string;

      if (existing) {
        await updateDocumentType(
          {
            category: docType.category,
            icon: docType.icon,
          },
          {
            where: { code: docType.code },
            transaction: t,
          }
        );
        documentTypeId = existing.id;
        console.log(
          `\x1b[33m→ Updated document type: ${docType.code} (${docType.category})\x1b[0m`
        );
      } else {
        const created = await createDocumentType(
          {
            code: docType.code,
            category: docType.category,
            icon: docType.icon,
          },
          { transaction: t }
        );
        documentTypeId = created.id;
        totalCreated++;
        console.log(
          `\x1b[32m✓ Created document type: ${docType.code} (${docType.category})\x1b[0m`
        );
      }

      // Create or update translations
      for (const [langCode, trans] of Object.entries(docType.translations)) {
        const langId = langMap[langCode];
        if (!langId) {
          console.log(
            `\x1b[33m⚠ Language not found: ${langCode}, skipping...\x1b[0m`
          );
          continue;
        }

        const existingTranslation = await findOneDocumentTypeTranslation({
          where: {
            document_type_id: documentTypeId,
            lang_id: langId,
          },
          transaction: t,
        });

        if (existingTranslation) {
          await updateDocumentTypeTranslation(
            {
              name: trans.name,
              description: trans.description,
              help_text: trans.help_text,
            },
            {
              where: {
                document_type_id: documentTypeId,
                lang_id: langId,
              },
              transaction: t,
            }
          );
          totalUpdated++;
        } else {
          await createDocumentTypeTranslation(
            {
              document_type_id: documentTypeId,
              lang_id: langId,
              name: trans.name,
              description: trans.description,
              help_text: trans.help_text,
            },
            { transaction: t }
          );
          totalCreated++;
        }
      }
    }

    await t.commit();
    console.log(
      `\x1b[32m✓ Created ${totalCreated} document types and translations\x1b[0m`
    );
    console.log(
      `\x1b[33m→ Updated ${totalUpdated} document types and translations\x1b[0m`
    );
    console.log("\x1b[36m✓ Document types seeding completed\x1b[0m");
  } catch (error) {
    await t.rollback();
    console.error("\x1b[31m✗ Error seeding document types:\x1b[0m", error);
    throw error;
  }
};
