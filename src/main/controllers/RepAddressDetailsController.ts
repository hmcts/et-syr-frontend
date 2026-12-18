import { Response } from 'express';

import { Form } from '../components/form';
import { repAddressForm } from '../definitions/address';
import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import { LoggerConstants, PageUrls, TranslationKeys } from '../definitions/constants';
import { FormContent, FormFields } from '../definitions/form';
import { saveAndContinueButton, saveForLaterButton } from '../definitions/radios';
import { assignFormData, getPageContent } from '../helpers/FormHelper';
import { setUrlLanguage } from '../helpers/LanguageHelper';
import { redirectToNextPageOrSave } from '../helpers/RepResponseHelper';
import { returnValidUrl } from '../helpers/RouterHelpers';
import { getLogger } from '../logger';

const logger = getLogger('RepAddressDetailsController');

export default class RepAddressDetailsController {
  private readonly form: Form;
  private readonly repAddressDetailsContent: FormContent = {
    fields: repAddressForm,
    submit: saveAndContinueButton,
    saveForLater: saveForLaterButton,
  } as never;

  constructor() {
    this.form = new Form(<FormFields>this.repAddressDetailsContent.fields);
  }

  public post = async (req: AppRequest, res: Response): Promise<void> => {
    const formData = this.form.getParsedBody<CaseWithId>(req.body, this.form.getFormFields());

    // set userCase
    req.session.userCase.repAddressLine1 = formData.repAddressLine1;
    req.session.userCase.repAddressLine2 = formData.repAddressLine2;
    req.session.userCase.repAddressPostTown = formData.repAddressPostTown;
    req.session.userCase.repAddressCountry = formData.repAddressCountry;
    req.session.userCase.repAddressPostCode = formData.repAddressPostCode;

    // validate form
    req.session.errors = this.form.getValidatorErrors(formData);
    if (req.session.errors.length > 0) {
      logger.error(LoggerConstants.ERROR_FORM_INVALID_DATA + ' Form: ' + this.form);
      return res.redirect(returnValidUrl(req.url));
    }

    // TODO: endSubSection for CYA if needed

    // TODO: save data

    // redirect to next page
    redirectToNextPageOrSave(req, res, PageUrls.REP_PHONE_NUMBER);
  };

  public get = (req: AppRequest, res: Response): void => {
    const content = getPageContent(req, this.repAddressDetailsContent, [
      TranslationKeys.COMMON,
      TranslationKeys.RESPONDENT_ENTER_ADDRESS,
      TranslationKeys.REP_ADDRESS_DETAILS,
    ]);
    assignFormData(req.session.userCase, this.form.getFormFields());
    res.render(TranslationKeys.REP_ADDRESS_POSTCODE, {
      ...content,
      addressManualUrl: setUrlLanguage(req, PageUrls.REP_ADDRESS_MANUAL),
    });
  };
}
