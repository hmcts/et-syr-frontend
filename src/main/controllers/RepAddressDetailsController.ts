import { Response } from 'express';

import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { PageUrls, TranslationKeys } from '../definitions/constants';
import { FormContent, FormFields } from '../definitions/form';
import { saveAndContinueButton, saveForLaterButton } from '../definitions/radios';
import { AnyRecord } from '../definitions/util-types';
import { assignFormData, getPageContent } from '../helpers/FormHelper';
import { checkFormAndSetUserCase, redirectToNextPageOrSave } from '../helpers/RepResponseHelper';
import { isContentCharsOrLessAndNotEmpty, isFieldFilledIn } from '../validators/validator';

export default class RepAddressDetailsController {
  private readonly form: Form;
  private readonly repAddressDetailsContent: FormContent = {
    fields: {
      repAddressLine1: {
        id: 'repAddressLine1',
        type: 'text',
        label: (l: AnyRecord): string => l.addressLine1,
        classes: 'govuk-!-width-one-half',
        attributes: { maxLength: 100 },
        validator: isContentCharsOrLessAndNotEmpty(100),
      },
      repAddressLine2: {
        id: 'repAddressLine2',
        type: 'text',
        label: (l: AnyRecord): string => l.addressLine2,
        classes: 'govuk-!-width-one-half',
      },
      repAddressPostTown: {
        id: 'repAddressPostTown',
        type: 'text',
        label: (l: AnyRecord): string => l.townOrCity,
        classes: 'govuk-!-width-one-half',
        validator: isFieldFilledIn,
      },
      repAddressCountry: {
        id: 'repAddressCountry',
        type: 'text',
        label: (l: AnyRecord): string => l.country,
        classes: 'govuk-!-width-one-half',
        validator: isFieldFilledIn,
      },
      repAddressPostCode: {
        id: 'repAddressPostCode',
        type: 'text',
        label: (l: AnyRecord): string => l.postcodeOrAreaCode,
        classes: 'govuk-!-width-one-half',
      },
    },
    submit: saveAndContinueButton,
    saveForLater: saveForLaterButton,
  } as never;

  constructor() {
    this.form = new Form(<FormFields>this.repAddressDetailsContent.fields);
  }

  public post = async (req: AppRequest, res: Response): Promise<void> => {
    checkFormAndSetUserCase(req, res, this.form);
    // TODO: endSubSection for CYA if needed
    // TODO: save data
    redirectToNextPageOrSave(req, res, PageUrls.REP_PHONE_NUMBER);
  };

  public get = (req: AppRequest, res: Response): void => {
    const content = getPageContent(req, this.repAddressDetailsContent, [
      TranslationKeys.COMMON,
      TranslationKeys.RESPONDENT_ENTER_ADDRESS,
      TranslationKeys.REP_ADDRESS_DETAILS,
    ]);
    assignFormData(req.session.userCase, this.form.getFormFields());
    res.render(TranslationKeys.REP_ADDRESS_DETAILS, {
      ...content,
    });
  };
}
