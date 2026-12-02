import { CaseDetailsValues, CaseworkerCaseFactory, ET3LoginPage, users } from '@hmcts/et-shared-test-library';
import { test } from '../fixtures/et.syr.test.fixtures';

let caseNumber: string;
let caseId: string;

test.describe.serial('ET3/Respondent Journey', () => {
  test.use({
    storageState: users.etRespondent2.sessionFile,
  });

  test.beforeEach(async () => {
    ({ caseId, caseNumber } = await CaseworkerCaseFactory.createEnglandAndAcceptCase());
  });

  test(
    'Validate ET3 Form start page and check case sensitivity',
    {
      tag: ['@accessibility', '@smoke'],
    },
    async ({ et3LoginPage, respondentCaseOverviewPage, respondentTaskListPage }) => {
      const respName = 'mrs test auto';
      const firstName = 'graYson';
      const lastName = 'beCker';

      //Assign a claim to respondent
      await et3LoginPage.processRespondentLogin(users.etRespondent2);
      await et3LoginPage.replyToNewClaim(caseId, caseNumber, respName, firstName, lastName);
      await respondentCaseOverviewPage.validateRespondentCaseOverviewPage();
      await respondentTaskListPage.validateTaskListPage();
    }
  );

  test(
    'Validate claimant details in respondent application',
    {
      tag: ['@accessibility'],
    },
    async ({ et3LoginPage }) => {
      //RET-5517
      await et3LoginPage.processRespondentLogin(users.etRespondent2);
      await et3LoginPage.replyToNewClaim(
        caseId,
        caseNumber,
        CaseDetailsValues.respondentName,
        CaseDetailsValues.claimantFirstName,
        CaseDetailsValues.claimantLastName
      );
      await et3LoginPage.validateClaimantDetailsInRespondentApp(
        CaseDetailsValues.claimantFirstName,
        CaseDetailsValues.claimantLastName
      );
    }
  );
  //RET-6200
  test(
    'Validating the error message after the respondent tries to reassign the same case',
    {
      tag: ['@accessibility'],
    },
    async ({ et3LoginPage, browserUtils }) => {
      await et3LoginPage.processRespondentLogin(users.etRespondent2);
      await et3LoginPage.replyToNewClaim(
        caseId,
        caseNumber,
        CaseDetailsValues.respondentName,
        CaseDetailsValues.claimantFirstName,
        CaseDetailsValues.claimantLastName
      );

      const respondent2BrowserPage = await browserUtils.openNewBrowserContext(users.etRespondent.sessionFile);
      const et3LoginPageForRespondent2 = new ET3LoginPage(respondent2BrowserPage);

      await et3LoginPageForRespondent2.processRespondentLogin(users.etRespondent);
      await et3LoginPageForRespondent2.replyToClaimAsNewRespondent(
        caseId,
        caseNumber,
        CaseDetailsValues.respondentName,
        CaseDetailsValues.claimantFirstName,
        CaseDetailsValues.claimantLastName
      );
      await et3LoginPageForRespondent2.assertErrorMessageIsVisible('Case has already assigned to a respondent');
    }
  );
});
