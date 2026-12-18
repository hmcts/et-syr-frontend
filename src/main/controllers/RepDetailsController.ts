import { Response } from 'express';

import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import { LoggerConstants, PageUrls, RepResponseTypeOfRep, TranslationKeys } from '../definitions/constants';
import { FormContent, FormFields } from '../definitions/form';
import { saveAndContinueButton, saveForLaterButton } from '../definitions/radios';
import { AnyRecord } from '../definitions/util-types';
import { assignFormData, getPageContent } from '../helpers/FormHelper';
import { redirectToNextPageOrSave } from '../helpers/RepResponseHelper';
import { returnValidUrl } from '../helpers/RouterHelpers';
import { getLogger } from '../logger';
import { isFieldFilledIn, isOptionSelected } from '../validators/validator';

const logger = getLogger('RepDetailsController');

export default class RepDetailsController {
  private readonly form: Form;
  private readonly representativeDetailsContent: FormContent = {
    fields: {
      repResponseTypeOfRep: {
        id: 'repResponseTypeOfRep',
        type: 'option',
        label: (l: AnyRecord): string => l.typeOfRepresentative,
        values: [
          { label: (l: AnyRecord): string => l.pleaseSelect, value: '' },
          { label: (l: AnyRecord): string => l.employmentAdvisor, value: RepResponseTypeOfRep.EMPLOYMENT_ADVISOR },
          {
            label: (l: AnyRecord): string => l.citizensAdviceBureau,
            value: RepResponseTypeOfRep.CITIZENS_ADVICE_BUREAU,
          },
          {
            label: (l: AnyRecord): string => l.freeRepresentationUnit,
            value: RepResponseTypeOfRep.FREE_REPRESENTATION_UNIT,
          },
          { label: (l: AnyRecord): string => l.lawCentre, value: RepResponseTypeOfRep.LAW_CENTRE },
          { label: (l: AnyRecord): string => l.tradeUnion, value: RepResponseTypeOfRep.TRADE_UNION },
          { label: (l: AnyRecord): string => l.solicitor, value: RepResponseTypeOfRep.SOLICITOR },
          { label: (l: AnyRecord): string => l.privateIndividual, value: RepResponseTypeOfRep.PRIVATE_INDIVIDUAL },
          { label: (l: AnyRecord): string => l.tradeAssociation, value: RepResponseTypeOfRep.TRADE_ASSOCIATION },
          { label: (l: AnyRecord): string => l.other, value: RepResponseTypeOfRep.OTHER },
        ],
        validator: isOptionSelected,
      },
      repResponseOrgName: {
        id: 'repResponseOrgName',
        type: 'text',
        label: (l: AnyRecord): string => l.representativeOrgName,
        attributes: { maxLength: 100 },
      },
      repResponseName: {
        id: 'repResponseName',
        type: 'text',
        label: (l: AnyRecord): string => l.representativeName,
        attributes: { maxLength: 100 },
        validator: isFieldFilledIn,
      },
    },
    submit: saveAndContinueButton,
    saveForLater: saveForLaterButton,
  };

  constructor() {
    this.form = new Form(<FormFields>this.representativeDetailsContent.fields);
  }

  public post = (req: AppRequest, res: Response): void => {
    const formData = this.form.getParsedBody<CaseWithId>(req.body, this.form.getFormFields());

    // set userCase
    req.session.userCase.repResponseTypeOfRep = formData.repResponseTypeOfRep;
    req.session.userCase.repResponseOrgName = formData.repResponseOrgName;
    req.session.userCase.repResponseName = formData.repResponseName;

    // validate form
    req.session.errors = this.form.getValidatorErrors(formData);
    if (req.session.errors.length > 0) {
      logger.error(LoggerConstants.ERROR_FORM_INVALID_DATA + ' Form: ' + this.form);
      return res.redirect(returnValidUrl(req.url));
    }

    // TODO: save data

    // redirect to next page
    redirectToNextPageOrSave(req, res, PageUrls.REP_ADDRESS_POSTCODE);
  };

  public get = (req: AppRequest, res: Response): void => {
    const content = getPageContent(req, this.representativeDetailsContent, [
      TranslationKeys.COMMON,
      TranslationKeys.REP_DETAILS,
    ]);
    assignFormData(req.session.userCase, this.form.getFormFields());
    res.render(TranslationKeys.REP_DETAILS, {
      ...content,
    });
  };
}
