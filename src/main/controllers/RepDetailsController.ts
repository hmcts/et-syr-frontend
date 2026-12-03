import { Response } from 'express';

import { Form } from '../components/form';
import { AppRequest } from '../definitions/appRequest';
import { CaseWithId } from '../definitions/case';
import { PageUrls, TranslationKeys } from '../definitions/constants';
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
      representativeType: {
        id: 'representativeType',
        type: 'option',
        label: (l: AnyRecord): string => l.typeOfRepresentative,
        values: [
          { label: (l: AnyRecord): string => l.pleaseSelect, value: '' },
          { label: (l: AnyRecord): string => l.employmentAdvisor, value: 'Employment Advisor' },
          { label: (l: AnyRecord): string => l.citizensAdviceBureau, value: 'Citizens Advice Bureau' },
          { label: (l: AnyRecord): string => l.freeRepresentationUnit, value: 'Free Representation Unit' },
          { label: (l: AnyRecord): string => l.lawCentre, value: 'Law Centre' },
          { label: (l: AnyRecord): string => l.tradeUnion, value: 'Trade Union' },
          { label: (l: AnyRecord): string => l.solicitor, value: 'Solicitor' },
          { label: (l: AnyRecord): string => l.privateIndividual, value: 'Private Individual' },
          { label: (l: AnyRecord): string => l.tradeAssociation, value: 'Trade Association' },
          { label: (l: AnyRecord): string => l.other, value: 'Other' },
        ],
        validator: isOptionSelected,
      },
      representativeOrgName: {
        id: 'representativeOrgName',
        type: 'text',
        label: (l: AnyRecord): string => l.representativeOrgName,
        attributes: { maxLength: 100 },
      },
      representativeName: {
        id: 'representativeName',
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

  public post = async (req: AppRequest, res: Response): Promise<void> => {
    const formData: Partial<CaseWithId> = this.form.getParsedBody<CaseWithId>(req.body, this.form.getFormFields());
    setUserCase(req, formData, []);

    req.session.errors = this.form.getValidatorErrors(formData);
    if (req.session.errors.length > 0) {
      const errorRedirectUrl = setUrlLanguage(req, PageUrls.REP_DETAILS);
      return res.redirect(returnValidUrl(errorRedirectUrl));
    }

    const nextPage = setUrlLanguage(req, PageUrls.REP_CONTACT_ADDRESS);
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
