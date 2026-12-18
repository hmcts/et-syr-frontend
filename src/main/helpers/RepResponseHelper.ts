import { Response } from 'express';

import { AppRequest } from '../definitions/appRequest';
import { PageUrls } from '../definitions/constants';

import { setUrlLanguage } from './LanguageHelper';
import { returnNextPage } from './RouterHelpers';

export const redirectToNextPageOrSave = (req: AppRequest, res: Response, pageUrls: string): void => {
  const nextPage = req.body?.saveForLater
    ? setUrlLanguage(req, PageUrls.RESPONSE_SAVED)
    : setUrlLanguage(req, pageUrls);
  returnNextPage(req, res, nextPage);
};
