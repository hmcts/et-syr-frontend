import { AppRequest } from '../../definitions/appRequest';
import { CaseWithId } from '../../definitions/case';
import { PageUrls, RepResponseTypeOfRep, TranslationKeys } from '../../definitions/constants';
import { SummaryListRow, addSummaryRowWithAction } from '../../definitions/govuk/govukSummaryList';
import { AnyRecord } from '../../definitions/util-types';
import { answersAddressFormatter } from '../AddressHelper';

export const getRepCYASection1 = (req: AppRequest, sectionCya?: string): SummaryListRow[] => {
  const section: SummaryListRow[] = [];
  const translations: AnyRecord = {
    ...req.t(TranslationKeys.COMMON as never, { returnObjects: true } as never),
    ...req.t(TranslationKeys.REP_DETAILS as never, { returnObjects: true } as never),
    ...req.t(TranslationKeys.REP_CYA_COMMON as never, { returnObjects: true } as never),
  };
  const { userCase } = req.session;

  section.push(
    addSummaryRowWithAction(
      translations.repContactDetails.typeOfRepresentative,
      getTypeOfRepLabel(userCase, translations),
      PageUrls.REP_DETAILS,
      translations.change,
      sectionCya
    )
  );

  section.push(
    addSummaryRowWithAction(
      translations.repContactDetails.representativeOrgName,
      userCase.repResponseOrgName || translations.notProvided,
      PageUrls.REP_DETAILS,
      translations.change,
      sectionCya
    )
  );

  section.push(
    addSummaryRowWithAction(
      translations.repContactDetails.representativeName,
      userCase.repResponseName || translations.notProvided,
      PageUrls.REP_DETAILS,
      translations.change,
      sectionCya
    )
  );

  section.push(
    addSummaryRowWithAction(
      translations.repContactDetails.address,
      answersAddressFormatter(
        userCase.repAddressLine1,
        userCase.repAddressLine2,
        userCase.repAddressPostTown,
        userCase.repAddressCountry,
        userCase.repAddressPostCode
      ),
      PageUrls.REP_ADDRESS_SELECT,
      translations.change,
      sectionCya
    )
  );

  section.push(
    addSummaryRowWithAction(
      translations.repContactDetails.phoneNumber,
      userCase.repPhoneNumber || translations.notProvided,
      PageUrls.REP_PHONE_NUMBER,
      translations.change,
      sectionCya
    )
  );

  return section;
};

const getTypeOfRepLabel = (userCase: CaseWithId, translations: AnyRecord): string => {
  const translationMap: Record<string, string> = {
    [RepResponseTypeOfRep.EMPLOYMENT_ADVISOR]: translations.employmentAdvisor,
    [RepResponseTypeOfRep.CITIZENS_ADVICE_BUREAU]: translations.citizensAdviceBureau,
    [RepResponseTypeOfRep.FREE_REPRESENTATION_UNIT]: translations.freeRepresentationUnit,
    [RepResponseTypeOfRep.LAW_CENTRE]: translations.lawCentre,
    [RepResponseTypeOfRep.TRADE_UNION]: translations.tradeUnion,
    [RepResponseTypeOfRep.SOLICITOR]: translations.solicitor,
    [RepResponseTypeOfRep.PRIVATE_INDIVIDUAL]: translations.privateIndividual,
    [RepResponseTypeOfRep.TRADE_ASSOCIATION]: translations.tradeAssociation,
    [RepResponseTypeOfRep.OTHER]: translations.other,
  };
  return translationMap[userCase?.repResponseTypeOfRep] ?? translations.notProvided;
};
