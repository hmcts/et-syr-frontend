import { Response } from 'express';

import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import { LoggerConstants, PageUrls, TranslationKeys } from '../definitions/constants';
import { FormContent, FormFields } from '../definitions/form';
import { saveAndContinueButton, saveForLaterButton } from '../definitions/radios';
import { AnyRecord } from '../definitions/util-types';
import { assignFormData, getPageContent } from '../helpers/FormHelper';
import { redirectToNextPageOrSave } from '../helpers/RepResponseHelper';
import { returnValidUrl } from '../helpers/RouterHelpers';
import { getLogger } from '../logger';
import { isContentCharsOrLessAndNotEmpty, isFieldFilledIn } from '../validators/validator';

const logger = getLogger('RepAddressManualController');

export default class RepAddressManualController {
  private readonly form: Form;
  private readonly repAddressManualContent: FormContent = {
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
    this.form = new Form(<FormFields>this.repAddressManualContent.fields);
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

    // TODO: save data

    // redirect to next page
    redirectToNextPageOrSave(req, res, PageUrls.REP_PHONE_NUMBER);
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
