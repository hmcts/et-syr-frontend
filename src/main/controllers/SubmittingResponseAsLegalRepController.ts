import config from 'config';
import { Response } from 'express';

import { AppRequest } from '../definitions/appRequest';
import {
  REGISTER_ORG_NEW_PATH,
  SERVICES_MANAGE_CASE_URL,
  SERVICES_MANAGE_ORG_URL,
  TranslationKeys,
} from '../definitions/constants';
import { FormContent } from '../definitions/form';
import { getPageContent } from '../helpers/FormHelper';

export default class SubmittingResponseAsLegalRepController {
  public get = (req: AppRequest, res: Response): void => {
    const content = getPageContent(req, <FormContent>{}, [
      TranslationKeys.COMMON,
      TranslationKeys.MAKING_RESPONSE_AS_LEGAL_REPRESENTATIVE,
      TranslationKeys.SUBMITTING_RESPONSE_AS_LEGAL_REPRESENTATIVE,
    ]);

    const signInLink: string = process.env.MANAGE_CASE_URL ?? config.get(SERVICES_MANAGE_CASE_URL);
    const createLinkBase: string = process.env.MANAGE_ORG_URL ?? config.get(SERVICES_MANAGE_ORG_URL);
    const createLink: string = createLinkBase + REGISTER_ORG_NEW_PATH;

    res.render(TranslationKeys.MAKING_RESPONSE_AS_LEGAL_REPRESENTATIVE, {
      ...content,
      createLink,
      signInLink,
    });
  };
}
