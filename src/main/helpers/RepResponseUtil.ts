import { Response } from 'express';

import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import {
  DefaultValues,
  ET3ModificationTypes,
  FormFieldNames,
  LoggerConstants,
  PageUrls,
  ValidationErrors,
} from '../definitions/constants';
import { ET3CaseDetailsLinkNames, LinkStatus } from '../definitions/links';
import { getLogger } from '../logger';
import { getCaseApi } from '../services/CaseService';
import ErrorUtils from '../utils/ErrorUtils';

import { formatApiCaseDataToCaseWithId } from './ApiFormatter';
import { setUserCase } from './CaseHelpers';
import { setUrlLanguage } from './LanguageHelper';
import { returnNextPage, returnValidUrl } from './RouterHelpers';

const logger = getLogger('RepResponseHelpers');

export const updateRepResponseWithET3Form = async (
  req: AppRequest,
  res: Response,
  form: Form,
  et3HubLinkName: string,
  et3HubLinkStatus: string,
  redirectUrl: string,
  fieldsToReset?: string[]
): Promise<void> => {
  const formData = form.getParsedBody<CaseWithId>(req.body, form.getFormFields());
  req.session.errors = form.getValidatorErrors(formData);
  if (req.session.errors.length > 0) {
    logger.error(LoggerConstants.ERROR_FORM_INVALID_DATA + ' Form: ' + form);
    return res.redirect(returnValidUrl(req.url));
  }

  setUserCase(req, formData, fieldsToReset);
  const userCase: CaseWithId = await updateRepET3Data(req, et3HubLinkName, et3HubLinkStatus);
  if (req.session.errors?.length > 0) {
    logger.error(LoggerConstants.ERROR_API);
    return res.redirect(returnValidUrl(req.url));
  }

  if (req.body?.saveForLater) {
    redirectUrl = setUrlLanguage(req, PageUrls.RESPONSE_SAVED);
  }
  req.session.userCase = userCase;
  returnNextPage(req, res, redirectUrl);
};

const updateRepET3Data = async (
  req: AppRequest,
  responseHubLinksSectionId: string,
  responseHubLinksSectionStatus: string
): Promise<CaseWithId> => {
  let caseWithId: CaseWithId;
  try {
    caseWithId = formatApiCaseDataToCaseWithId(
      (
        await getCaseApi(req.session.user?.accessToken)?.modifyEt3Data(
          req,
          ET3ModificationTypes.MODIFICATION_TYPE_UPDATE,
          ET3CaseDetailsLinkNames.RespondentResponse,
          LinkStatus.IN_PROGRESS,
          responseHubLinksSectionId,
          responseHubLinksSectionStatus
        )
      )?.data,
      req
    );
  } catch (e) {
    logger.error(LoggerConstants.ERROR_API + 'modifyEt3Data' + DefaultValues.STRING_NEW_LINE + e);
    ErrorUtils.setManualErrorToRequestSessionWithRemovingExistingErrors(
      req,
      ValidationErrors.API,
      FormFieldNames.GENERIC_FORM_FIELDS.HIDDEN_ERROR_FIELD
    );
    return;
  }
  return caseWithId;
};
