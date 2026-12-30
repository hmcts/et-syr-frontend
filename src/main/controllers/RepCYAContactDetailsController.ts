import { Response } from 'express';

import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import { InterceptPaths, LoggerConstants, PageUrls, TranslationKeys } from '../definitions/constants';
import { AnyRecord } from '../definitions/util-types';
import { redirectToNextPageOrSave } from '../helpers/RepResponseHelper';
import { returnValidUrl } from '../helpers/RouterHelpers';
import { getRepCYASection1 } from '../helpers/controller/RepCYAHelper';
import { getLogger } from '../logger';

import BaseCYAController from './BaseCYAController';

const logger = getLogger('RepCYAContactDetailsController');

export default class RepCYAContactDetailsController extends BaseCYAController {
  constructor() {
    super('repContactDetailsSection');
  }

  public post = async (req: AppRequest, res: Response): Promise<void> => {
    const formData = this.form.getParsedBody<CaseWithId>(req.body, this.form.getFormFields());

    // set userCase
    req.session.userCase.repPhoneNumber = formData.repPhoneNumber;

    // validate form
    req.session.errors = this.form.getValidatorErrors(formData);
    if (req.session.errors.length > 0) {
      logger.error(LoggerConstants.ERROR_FORM_INVALID_DATA + ' Form: ' + this.form);
      return res.redirect(returnValidUrl(req.url));
    }

    // TODO: save data

    // redirect to next page
    redirectToNextPageOrSave(req, res, PageUrls.REP_COMMUNICATIONS_PREFERENCE);
  };

  public get = (req: AppRequest, res: Response): void => {
    const translations: AnyRecord = {
      ...req.t(TranslationKeys.COMMON as never, { returnObjects: true } as never),
      ...req.t(TranslationKeys.SIDEBAR_CONTACT_US as never, { returnObjects: true } as never),
      ...req.t(TranslationKeys.REP_CYA_COMMON as never, { returnObjects: true } as never),
    };
    res.render(TranslationKeys.REP_CYA_COMMON, {
      ...translations,
      form: this.formContent,
      et3ResponseSection1: getRepCYASection1(req, InterceptPaths.REP_CONTACT_DETAILS_CHANGE),
      subheading: translations.repContactDetails.sectionHeading,
      hideContactUs: true,
    });
  };
}
