import { CaseDetailsValues, CaseworkerCaseFactory, users } from '@hmcts/et-shared-test-library';
import { test } from '../fixtures/et.syr.test.fixtures';

let caseNumber: any;
let caseId: string;

test.describe('Respondent Store Application for unrepresented cases', () => {
  test.use({
    storageState: users.etRespondent.sessionFile,
  });

  //TODO
  test.beforeEach(async ({ et3LoginPage }) => {
    ({ caseId, caseNumber } = await CaseworkerCaseFactory.createEnglandAndAcceptCase());
    await et3LoginPage.processRespondentLogin(users.etRespondent);
    await et3LoginPage.replyToNewClaim(
      caseId,
      caseNumber,
      CaseDetailsValues.respondentName,
      CaseDetailsValues.claimantFirstName,
      CaseDetailsValues.claimantLastName
    );
  });

  test('Unrepresented Respondent to store Rule 92 application- Correspondence Yes', async ({
    respondentCaseOverviewPage,
  }) => {
    //RET-5466
    await respondentCaseOverviewPage.unrepresentedRespondentMakeApplication('Rule92', true);
    await respondentCaseOverviewPage.unrepresentedRespondentValidateApplication(true);
  });

  test("Unrepresented Respondent to submit Rule 92 application- Correspondence No'", async ({
    respondentCaseOverviewPage,
  }) => {
    //RET-5466
    await respondentCaseOverviewPage.unrepresentedRespondentMakeApplication('Rule92', false);
    await respondentCaseOverviewPage.unrepresentedRespondentValidateApplication(false);
  });
});
