import { Response } from 'express';

import { Form } from '../components/form';
import { repAddressForm } from '../definitions/address';
import { AppRequest } from '../definitions/appRequest';
import { PageUrls, TranslationKeys } from '../definitions/constants';
import { FormContent, FormFields } from '../definitions/form';
import { saveAndContinueButton, saveForLaterButton } from '../definitions/radios';
import { assignFormData, getPageContent } from '../helpers/FormHelper';
import { setUrlLanguage } from '../helpers/LanguageHelper';
import { updateRepForm } from '../helpers/RepResponseHelper';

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

  public post = (req: AppRequest, res: Response): void => {
    // TODO: endSubSection for CYA if needed
    updateRepForm(req, res, this.form, PageUrls.REP_PHONE_NUMBER);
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
