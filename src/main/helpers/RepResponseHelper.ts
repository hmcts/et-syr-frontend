import { Response } from 'express';

import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import { LoggerConstants, PageUrls } from '../definitions/constants';
import { getLogger } from '../logger';

import { setUserCase } from './CaseHelpers';
import { setUrlLanguage } from './LanguageHelper';
import { returnNextPage, returnValidUrl } from './RouterHelpers';

const logger = getLogger('RepResponseHelper');

export const updateRepForm = (
  req: AppRequest,
  res: Response,
  form: Form,
  redirectUrl: string,
  fieldsToReset?: string[]
): void => {
  const formData = form.getParsedBody<CaseWithId>(req.body, form.getFormFields());

  // validate form
  req.session.errors = form.getValidatorErrors(formData);
  if (req.session.errors.length > 0) {
    logger.error(LoggerConstants.ERROR_FORM_INVALID_DATA + ' Form: ' + form);
    return res.redirect(returnValidUrl(req.url));
  }

  // set userCase
  setUserCase(req, formData, fieldsToReset);

  // TODO: save data

  // redirect to next page
  redirectToNextPageOrSave(req, res, redirectUrl);
};

export const redirectToNextPageOrSave = (req: AppRequest, res: Response, pageUrls: string): void => {
  const nextPage = req.body?.saveForLater
    ? setUrlLanguage(req, PageUrls.RESPONSE_SAVED)
    : setUrlLanguage(req, pageUrls);
  returnNextPage(req, res, nextPage);
};
