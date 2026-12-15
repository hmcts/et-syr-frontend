import { Response } from 'express';

import { getAddressesForPostcode } from '../address';
import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import { FormFieldNames, LoggerConstants, PageUrls, TranslationKeys, ValidationErrors } from '../definitions/constants';
import { FormContent, FormFields } from '../definitions/form';
import { saveAndContinueButton, saveForLaterButton } from '../definitions/radios';
import { AnyRecord } from '../definitions/util-types';
import { getAddressTypesFromResponse } from '../helpers/AddressHelper';
import { convertJsonArrayToTitleCase } from '../helpers/CaseHelpers';
import { assignAddresses, getPageContent } from '../helpers/FormHelper';
import { setUrlLanguage } from '../helpers/LanguageHelper';
import { redirectToNextPageOrSave } from '../helpers/RepResponseHelper';
import { returnValidUrl } from '../helpers/RouterHelpers';
import { getLogger } from '../logger';
import ErrorUtils from '../utils/ErrorUtils';
import NumberUtils from '../utils/NumberUtils';
import StringUtils from '../utils/StringUtils';
import { isOptionSelected } from '../validators/validator';

const logger = getLogger('RepAddressSelectController');

export default class RepAddressSelectController {
  private readonly form: Form;
  private readonly respondentSelectPostCodeContent: FormContent = {
    fields: {
      repAddressTypes: {
        id: 'repAddressTypes',
        type: 'option',
        label: (l: AnyRecord): string => l.selectAddress,
        isPageHeading: true,
        labelSize: 'l',
        validator: isOptionSelected,
      },
    },
    submit: saveAndContinueButton,
    saveForLater: saveForLaterButton,
  };

  constructor() {
    this.form = new Form(<FormFields>this.respondentSelectPostCodeContent.fields);
  }

  public post = (req: AppRequest, res: Response): void => {
    const formData = this.form.getParsedBody<CaseWithId>(req.body, this.form.getFormFields());

    // validate form
    req.session.errors = this.form.getValidatorErrors(formData);
    const errorRedirectUrl = setUrlLanguage(req, PageUrls.REP_ADDRESS_SELECT);
    if (req.session.errors.length > 0) {
      logger.error(LoggerConstants.ERROR_FORM_INVALID_DATA + 'Case Id: ' + req.session?.userCase?.id);
      return res.redirect(returnValidUrl(errorRedirectUrl));
    }

    // get selected address index
    const selectedAddressIndex = formData?.repAddressTypes?.toString();
    if (NumberUtils.isNonNumericValue(selectedAddressIndex) && selectedAddressIndex !== '0') {
      ErrorUtils.setManualErrorToRequestSessionWithRemovingExistingErrors(
        req,
        ValidationErrors.ADDRESS_NOT_SELECTED,
        'repAddressTypes'
      );
      return res.redirect(returnValidUrl(errorRedirectUrl));
    }

    // get selected address
    const selectedAddress = StringUtils.isNotBlank(selectedAddressIndex)
      ? req.session.userCase?.repAddresses?.at(Number(selectedAddressIndex))
      : undefined;
    if (!selectedAddress) {
      ErrorUtils.setManualErrorToRequestSessionWithRemovingExistingErrors(
        req,
        ValidationErrors.SELECTED_ADDRESS_NOT_FOUND,
        FormFieldNames.GENERIC_FORM_FIELDS.HIDDEN_ERROR_FIELD
      );
      return res.redirect(returnValidUrl(errorRedirectUrl));
    }

    // set userCase
    req.session.userCase.repAddressLine1 = selectedAddress.street1;
    req.session.userCase.repAddressLine2 = selectedAddress.street2;
    req.session.userCase.repAddressPostTown = selectedAddress.town;
    req.session.userCase.repAddressCountry = selectedAddress.country;
    req.session.userCase.repAddressPostCode = selectedAddress.postcode;

    // TODO: save data

    // redirect to next page
    redirectToNextPageOrSave(req, res, PageUrls.REP_ADDRESS_DETAILS);
  };

  public get = async (req: AppRequest, res: Response): Promise<void> => {
    const addressList = await getAddressesForPostcode(req.session.userCase.repAddressPostCode);
    const response = convertJsonArrayToTitleCase(addressList);
    req.session.userCase.repAddresses = response;
    req.session.userCase.repAddressTypes = getAddressTypesFromResponse(req.url, response);
    const content = getPageContent(req, this.respondentSelectPostCodeContent, [
      TranslationKeys.COMMON,
      TranslationKeys.RESPONDENT_SELECT_POST_CODE,
      TranslationKeys.REP_ADDRESS_SELECT,
    ]);
    assignAddresses(req.session.userCase, this.form.getFormFields());
    res.render(TranslationKeys.REP_ADDRESS_SELECT, {
      ...content,
      cannotFindAddress: setUrlLanguage(req, PageUrls.REP_ADDRESS_DETAILS),
    });
  };
}
