import { Response } from 'express';

import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import { PageUrls, RepResponseTypeOfRep, TranslationKeys } from '../definitions/constants';
import { FormContent, FormFields } from '../definitions/form';
import { saveAndContinueButton, saveForLaterButton } from '../definitions/radios';
import { AnyRecord } from '../definitions/util-types';
import { setUserCase } from '../helpers/CaseHelpers';
import { assignFormData, getPageContent } from '../helpers/FormHelper';
import { setUrlLanguage } from '../helpers/LanguageHelper';
import { returnValidUrl } from '../helpers/RouterHelpers';
import { isFieldFilledIn, isOptionSelected } from '../validators/validator';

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
    const formData: Partial<CaseWithId> = this.form.getParsedBody<CaseWithId>(req.body, this.form.getFormFields());
    setUserCase(req, formData, []);

    req.session.errors = this.form.getValidatorErrors(formData);
    if (req.session.errors.length > 0) {
      const errorRedirectUrl = setUrlLanguage(req, PageUrls.REP_DETAILS);
      return res.redirect(returnValidUrl(errorRedirectUrl));
    }

    // TODO: save data

    const nextPage = req.body?.saveForLater
      ? setUrlLanguage(req, PageUrls.RESPONSE_SAVED)
      : setUrlLanguage(req, PageUrls.REP_ADDRESS_ENTER_POSTCODE);
    res.redirect(returnValidUrl(nextPage));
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
