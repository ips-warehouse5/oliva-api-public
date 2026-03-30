import { findAllProductFeeKindLang } from "@/repositories/ProductFeeKindLangRepository";
import { findOneLanguage } from "@/repositories/LanguageRepository";

/**
 * Get localized fee names for given fee codes
 * @param feeCodes Array of fee codes to get translations for
 * @param languageCode Language code (e.g., 'en', 'ar')
 * @returns Object mapping fee codes to localized names
 */
export async function getLocalizedFeeNames(
  feeCodes: string[],
  languageCode: string = 'en'
): Promise<{ [feeCode: string]: { local: string; value: string } }> {
  try {
    // Get language ID by code
    const language = await findOneLanguage({
      where: { 
        code: languageCode, 
        is_active: true, 
        deleted_at: null 
      }
    });

    if (!language) {
      console.warn(`Language with code ${languageCode} not found, falling back to English`);
      return {};
    }

    // Get fee translations for the specified language
    const feeTranslations = await findAllProductFeeKindLang({
      where: {
        fee_code: feeCodes,
        lang_id: language.id,
        deleted_at: null
      }
    });

    // Create mapping of fee codes to localized names
    const localizedFees: { [feeCode: string]: { local: string; value: string } } = {};
    
    for (const translation of feeTranslations) {
      localizedFees[translation.fee_code] = {
        local: translation.display_name,
        value: translation.fee_code // Keep original fee code as value
      };
    }

    return localizedFees;
  } catch (error) {
    console.error('Error getting localized fee names:', error);
    return {};
  }
}

/**
 * Format fees with localization information
 * @param fees Object with fee codes as keys and amounts as values
 * @param languageCode Language code for localization
 * @returns Formatted fees with localization
 */
export async function formatFeesWithLocalization(
  fees: { [key: string]: number },
  languageCode: string = 'en'
): Promise<{ [key: string]: { local: string; value: string; amount: number } }> {
  try {
    const feeCodes = Object.keys(fees);
    const localizedNames = await getLocalizedFeeNames(feeCodes, languageCode);
    
    const formattedFees: { [key: string]: { local: string; value: string; amount: number } } = {};
    
    for (const [feeCode, amount] of Object.entries(fees)) {
      const localizedName = localizedNames[feeCode];
      formattedFees[feeCode] = {
        local: localizedName?.local || feeCode, // Fallback to fee code if no translation
        value: feeCode,
        amount: amount
      };
    }
    
    return formattedFees;
  } catch (error) {
    console.error('Error formatting fees with localization:', error);
    return {};
  }
}

