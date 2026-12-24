import { Response } from 'express';

import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import { PageUrls, TranslationKeys } from '../definitions/constants';
import { FormContent, FormFields } from '../definitions/form';
import { saveAndContinueButton, saveForLaterButton } from '../definitions/radios';
import { AnyRecord } from '../definitions/util-types';
import { assignFormData, getPageContent } from '../helpers/FormHelper';
import { redirectToNextPageOrSave, validateAndRedirectError } from '../helpers/RepResponseHelper';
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

  public post = async (req: AppRequest, res: Response): Promise<void> => {
    const formData = this.form.getParsedBody<CaseWithId>(req.body, this.form.getFormFields());

    // set userCase
    req.session.userCase.repPhoneNumber = formData.repPhoneNumber;

    // validate form
    if (validateAndRedirectError(req, res, this.form, formData)) {
      return;
    }

    // TODO: save data

    // redirect to next page
    redirectToNextPageOrSave(req, res, PageUrls.REP_CHECK_YOUR_ANSWERS_CONTACT); // TODO: next page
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
