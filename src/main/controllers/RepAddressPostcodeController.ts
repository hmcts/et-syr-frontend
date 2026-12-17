import { Response } from 'express';

import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import { PageUrls, TranslationKeys } from '../definitions/constants';
import { FormContent, FormFields } from '../definitions/form';
import { saveAndContinueButton, saveForLaterButton } from '../definitions/radios';
import { AnyRecord } from '../definitions/util-types';
import { assignFormData, getPageContent } from '../helpers/FormHelper';
import { setUrlLanguage } from '../helpers/LanguageHelper';
import { checkFormData, redirectToNextPageOrSave } from '../helpers/RepResponseHelper';
import { isValidUKPostcode } from '../validators/address_validator';

export default class RepAddressPostcodeController {
  private readonly form: Form;
  private readonly repPostcodeContent: FormContent = {
    fields: {
      repAddressPostCode: {
        id: 'repAddressPostCode',
        type: 'text',
        label: (l: AnyRecord): string => l.enterPostcode,
        classes: 'govuk-!-width-one-half',
        attributes: {
          maxLength: 14,
          autocomplete: 'postal-code',
        },
        validator: isValidUKPostcode,
      },
    },
    submit: saveAndContinueButton,
    saveForLater: saveForLaterButton,
  } as never;

  constructor() {
    this.form = new Form(<FormFields>this.repPostcodeContent.fields);
  }

  public post = async (req: AppRequest, res: Response): Promise<void> => {
    const formData = this.form.getParsedBody<CaseWithId>(req.body, this.form.getFormFields());

    // set userCase
    req.session.userCase.repAddressPostCode = formData.repAddressPostCode;

    // validate form
    checkFormData(req, res, this.form, formData);

    // TODO: save data

    // redirect to next page
    redirectToNextPageOrSave(req, res, PageUrls.REP_ADDRESS_SELECT);
  };

  public get = (req: AppRequest, res: Response): void => {
    const content = getPageContent(req, this.repPostcodeContent, [
      TranslationKeys.COMMON,
      TranslationKeys.RESPONDENT_ENTER_POST_CODE,
      TranslationKeys.REP_ADDRESS_POSTCODE,
    ]);
    assignFormData(req.session.userCase, this.form.getFormFields());
    res.render(TranslationKeys.REP_ADDRESS_POSTCODE, {
      ...content,
      liveOutsideUKLink: setUrlLanguage(req, PageUrls.REP_ADDRESS_OUTSIDE_UK),
    });
  };
}
