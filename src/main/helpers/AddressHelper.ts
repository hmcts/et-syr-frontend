import { AddressType } from '../definitions/case';
import { languages } from '../definitions/constants';
import localesCy from '../resources/locales/cy/translation/common.json';
import locales from '../resources/locales/en/translation/common.json';

export const answersAddressFormatter = (
  line1?: string,
  line2?: string,
  line3?: string,
  line4?: string,
  line5?: string,
  line6?: string,
  line7?: string
): string => {
  let addresstring = '';
  if (line1 !== undefined && line1.length > 1) {
    addresstring += line1 + ', ';
  }
  if (line2 !== undefined && line2.length > 1) {
    addresstring += line2 + ', ';
  }
  if (line3 !== undefined && line3.length > 1) {
    addresstring += line3 + ', ';
  }
  if (line4 !== undefined && line4.length > 1) {
    addresstring += line4 + ', ';
  }
  if (line5 !== undefined && line5.length > 1) {
    addresstring += line5 + ', ';
  }
  if (line6 !== undefined && line6.length > 1) {
    addresstring += line6 + ', ';
  }
  if (line7 !== undefined && line7.length > 1) {
    addresstring += line7 + ', ';
  }
  if (addresstring.length > 1) {
    addresstring = addresstring.slice(0, -2);
  }
  return addresstring;
};

/**
 * Gets address dropdown options list from the response.
 * @param reqUrl req.url used to determine the language
 * @param response from getAddressesForPostcode > convertJsonArrayToTitleCase
 * @returns Address dropdown options, including the default selection.
 */
export const getAddressTypesFromResponse = (reqUrl: string, response: Record<string, string>[]): AddressType[] => {
  const isWelsh = reqUrl?.includes(languages.WELSH_URL_POSTFIX);
  const selectDefaultSeveral = isWelsh ? localesCy.selectDefaultSeveral : locales.selectDefaultSeveral;
  const selectDefaultNone = isWelsh ? localesCy.selectDefaultNone : locales.selectDefaultNone;
  const addressTypes: AddressType[] = [
    {
      selected: true,
      label: response.length > 0 ? selectDefaultSeveral : selectDefaultNone,
    },
  ];
  response.forEach((address, index) => {
    addressTypes.push({
      value: index,
      label: address.fullAddress,
    });
  });
  return addressTypes;
};
