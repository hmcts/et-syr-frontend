import { Response } from 'express';

import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import { LoggerConstants, PageUrls } from '../definitions/constants';
import { getLogger } from '../logger';

import { setUrlLanguage } from './LanguageHelper';
import { returnNextPage, returnValidUrl } from './RouterHelpers';

const logger = getLogger('RepResponseHelpers');

export const checkFormAndSetUserCase = (req: AppRequest, res: Response, form: Form): void => {
  const formData = form.getParsedBody<CaseWithId>(req.body, form.getFormFields());
  req.session.errors = form.getValidatorErrors(formData);
  if (req.session.errors.length > 0) {
    logger.error(LoggerConstants.ERROR_FORM_INVALID_DATA + ' Form: ' + form);
    return res.redirect(returnValidUrl(req.url));
  }
};

export const checkFormData = (req: AppRequest, res: Response, form: Form, formData: Partial<CaseWithId>): void => {
  req.session.errors = form.getValidatorErrors(formData);
  if (req.session.errors.length > 0) {
    logger.error(LoggerConstants.ERROR_FORM_INVALID_DATA + ' Form: ' + form);
    return res.redirect(returnValidUrl(req.url));
  }
};

export const redirectToNextPageOrSave = (req: AppRequest, res: Response, pageUrls: string): void => {
  const nextPage = req.body?.saveForLater
    ? setUrlLanguage(req, PageUrls.RESPONSE_SAVED)
    : setUrlLanguage(req, pageUrls);
  returnNextPage(req, res, nextPage);
};
