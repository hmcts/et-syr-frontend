import {
  CaseDetailsValues,
  CaseEventApi,
  CaseTypeLocation,
  CitizenClaimantFactory,
  users,
} from '@hmcts/et-shared-test-library';
import { test } from '../fixtures/et.syr.test.fixtures';

let caseNumber: string;
let caseId: string;

const respName = 'Mrs Test Auto';
const firstName = 'Grayson';
const lastName = 'Becker';

test.describe('ET3/Respondent Journey', () => {
  test.use({
    storageState: users.etRespondent.sessionFile,
  });
  test.beforeEach(async () => {
    caseId = await CitizenClaimantFactory.createAndSubmitClaim(CaseTypeLocation.EnglandAndWales);
    ({ caseId, caseNumber } = await CaseEventApi.caseWorkerDoesEt1VettingAndAcceptCaseEngland(caseId));
  });

  test('Respondent Assign a claim (ET3)', async ({
    et3LoginPage,
    responseLandingPage,
    respContactDetailsPages,
    respClaimantDetails,
    respContestClaim,
    respSubmitEt3,
  }) => {
    //Assign a claim to respondent
    await et3LoginPage.processRespondentLogin(users.etRespondent);
    await et3LoginPage.replyToNewClaim(
      caseId,
      caseNumber,
      CaseDetailsValues.respondentName,
      CaseDetailsValues.claimantFirstName,
      CaseDetailsValues.claimantLastName
    );
    await responseLandingPage.startEt3();
    await respContactDetailsPages.et3Section1();
    await respClaimantDetails.et3Section2();
    await respContestClaim.et3Section3();
    await respSubmitEt3.checkYourAnswers();
  });

  test('Respondent makes Type C Application successfully', async ({ et3LoginPage, respondentCaseOverviewPage }) => {
    //Assign a claim to respondent
    await et3LoginPage.processRespondentLogin(users.etRespondent);
    await et3LoginPage.replyToNewClaim(caseId, caseNumber, respName, firstName, lastName);

    //make type B application
    await respondentCaseOverviewPage.respondentMakeApplication('TypeC', false);

    //validate application is visible in respondent application link
    await respondentCaseOverviewPage.validateApplication('TypeC');
  });
});

let subRef: string;
test.describe('Contact details verification', () => {
  test.use({
    storageState: users.etRespondent.sessionFile,
  });
  test.beforeEach(async ({}) => {
    subRef = await CitizenClaimantFactory.progressCaseFromCreateToEt3(CaseTypeLocation.EnglandAndWales);
  });
  //RET-5767
  test(
    'Respondent validates claimant contact details',
    { tag: '@demo' },
    async ({ et3LoginPage, respondentCaseOverviewPage }) => {
      const data = await CitizenClaimantFactory.getCaseDataForCaseWorker(subRef.toString());
      console.log(`Case Number is : ${JSON.stringify(data.case_data.ethosCaseReference)}`);
      caseNumber = data.case_data.ethosCaseReference;

      await et3LoginPage.processRespondentLoginForExistingCase(users.etRespondent, caseNumber);
      await respondentCaseOverviewPage.validateRespondentClaimantContactDetailsPage();
    }
  );
});
