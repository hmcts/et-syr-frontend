import { Response } from 'express';

import { Form } from '../components/form';
import { repAddressForm } from '../definitions/address';
import { AppRequest } from '../definitions/appRequest';
import { PageUrls, TranslationKeys } from '../definitions/constants';
import { FormContent, FormFields } from '../definitions/form';
import { saveAndContinueButton, saveForLaterButton } from '../definitions/radios';
import { assignFormData, getPageContent } from '../helpers/FormHelper';
import { updateRepForm } from '../helpers/RepResponseHelper';

export default class RepAddressManualController {
  private readonly form: Form;
  private readonly repAddressManualContent: FormContent = {
    fields: repAddressForm,
    submit: saveAndContinueButton,
    saveForLater: saveForLaterButton,
  } as never;

  constructor() {
    this.form = new Form(<FormFields>this.repAddressManualContent.fields);
  }

  public post = (req: AppRequest, res: Response): void => {
    updateRepForm(req, res, this.form, PageUrls.REP_PHONE_NUMBER);
  };

  public get = (req: AppRequest, res: Response): void => {
    // Remove postcode "required" error carried over from previous page
    if (Array.isArray(req.session.errors)) {
      req.session.errors = req.session.errors.filter(
        err => !(err.propertyName === 'repAddressPostCode' && err.errorType === 'required')
      );
    }

    const content = getPageContent(req, this.repAddressManualContent, [
      TranslationKeys.COMMON,
      TranslationKeys.RESPONDENT_ENTER_ADDRESS,
      TranslationKeys.REP_ADDRESS_DETAILS,
      TranslationKeys.REP_ADDRESS_MANUAL,
    ]);
    assignFormData(req.session.userCase, this.form.getFormFields());
    res.render(TranslationKeys.REP_ADDRESS_POSTCODE, {
      ...content,
    });
  };
}
