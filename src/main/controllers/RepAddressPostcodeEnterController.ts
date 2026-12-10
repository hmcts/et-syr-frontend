import { Response } from 'express';

import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import { LoggerConstants, PageUrls, TranslationKeys } from '../definitions/constants';
import { FormContent, FormFields } from '../definitions/form';
import { saveAndContinueButton, saveForLaterButton } from '../definitions/radios';
import { AnyRecord } from '../definitions/util-types';
import { assignFormData, getPageContent } from '../helpers/FormHelper';
import { setUrlLanguage } from '../helpers/LanguageHelper';
import { returnValidUrl } from '../helpers/RouterHelpers';
import { getLogger } from '../logger';
import { isValidUKPostcode } from '../validators/address_validator';

const logger = getLogger('RepAddressPostcodeEnterController');

export default class RepAddressPostcodeEnterController {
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
    req.session.errors = this.form.getValidatorErrors(formData);
    if (req.session.errors.length > 0) {
      logger.error(LoggerConstants.ERROR_FORM_INVALID_DATA + 'CaseId: ' + req.session?.userCase?.id);
      const redirectUrl = setUrlLanguage(req, PageUrls.REP_ADDRESS_ENTER_POSTCODE);
      return res.redirect(returnValidUrl(redirectUrl));
    }

    const redirectUrl = setUrlLanguage(req, PageUrls.REP_ADDRESS_SELECT);
    req.session.userCase.repAddressPostCode = formData.repAddressPostCode;
    return res.redirect(returnValidUrl(redirectUrl));
  };

  public get = (req: AppRequest, res: Response): void => {
    const content = getPageContent(req, this.repPostcodeContent, [
      TranslationKeys.COMMON,
      TranslationKeys.RESPONDENT_ENTER_POST_CODE,
      TranslationKeys.REP_ADDRESS_ENTER_POSTCODE,
    ]);
    assignFormData(req.session.userCase, this.form.getFormFields());
    res.render(TranslationKeys.REP_ADDRESS_ENTER_POSTCODE, {
      ...content,
      liveOutsideUKLink: setUrlLanguage(req, PageUrls.REP_ADDRESS_OUTSIDE_UK),
    });
  };
}
