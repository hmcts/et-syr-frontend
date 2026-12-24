import { Response } from 'express';

import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { PageUrls, TranslationKeys } from '../definitions/constants';
import { FormContent, FormFields } from '../definitions/form';
import { saveAndContinueButton, saveForLaterButton } from '../definitions/radios';
import { AnyRecord } from '../definitions/util-types';
import { assignFormData, getPageContent } from '../helpers/FormHelper';
import { updateRepForm } from '../helpers/RepResponseHelper';
import { isPhoneNumberValid } from '../validators/validator';

export default class RepPhoneNumberController {
  private readonly form: Form;
  private readonly repPhoneNumberContent: FormContent = {
    fields: {
      repPhoneNumber: {
        id: 'repPhoneNumber',
        type: 'text',
        label: (l: AnyRecord): string => l.phoneNumber,
        classes: 'govuk-input--width-20',
        attributes: {
          maxLength: 20,
        },
        validator: isPhoneNumberValid,
      },
    },
    submit: saveAndContinueButton,
    saveForLater: saveForLaterButton,
  } as never;

  constructor() {
    this.form = new Form(<FormFields>this.repPhoneNumberContent.fields);
  }

  public post = (req: AppRequest, res: Response): void => {
    updateRepForm(req, res, this.form, PageUrls.REP_CHECK_YOUR_ANSWERS_CONTACT);
  };

  public get = (req: AppRequest, res: Response): void => {
    const content = getPageContent(req, this.repPhoneNumberContent, [
      TranslationKeys.COMMON,
      TranslationKeys.REP_PHONE_NUMBER,
    ]);
    assignFormData(req.session.userCase, this.form.getFormFields());
    res.render(TranslationKeys.REP_COMMON, {
      ...content,
    });
  };
}
