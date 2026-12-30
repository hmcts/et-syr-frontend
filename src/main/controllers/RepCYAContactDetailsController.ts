import { Response } from 'express';

import { AppRequest } from '../definitions/appRequest';
import { YesOrNo } from '../definitions/case';
import { InterceptPaths, PageUrls, TranslationKeys } from '../definitions/constants';
import { ET3HubLinkNames, LinkStatus } from '../definitions/links';
import { AnyRecord } from '../definitions/util-types';
import { conditionalRedirect } from '../helpers/RouterHelpers';
import { getRepCYASection1 } from '../helpers/controller/RepCYAHelper';
import ET3Util from '../utils/ET3Util';

import BaseCYAController from './BaseCYAController';

export default class RepCYAContactDetailsController extends BaseCYAController {
  constructor() {
    super('repContactDetailsSection');
  }

  public post = async (req: AppRequest, res: Response): Promise<void> => {
    const linkStatus = conditionalRedirect(req, this.form.getFormFields(), YesOrNo.YES)
      ? LinkStatus.COMPLETED
      : LinkStatus.IN_PROGRESS_CYA;

    // TODO: Save data
    await ET3Util.updateET3ResponseWithET3Form(
      req,
      res,
      this.form,
      ET3HubLinkNames.ContactDetails,
      linkStatus,
      PageUrls.HEARING_PREFERENCES
    );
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
      et3ResponseSection1: getRepCYASection1(req, InterceptPaths.CONTACT_DETAILS_CHANGE),
      subheading: translations.repContactDetails.sectionHeading,
      hideContactUs: true,
    });
  };
}
