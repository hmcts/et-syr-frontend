import SubmittingResponseAsLegalRepController from '../../../main/controllers/SubmittingResponseAsLegalRepController';
import { TranslationKeys } from '../../../main/definitions/constants';
import commonJsonRaw from '../../../main/resources/locales/en/translation/common.json';
import makeJsonRaw from '../../../main/resources/locales/en/translation/making-response-as-legal-representative.json';
import submitJsonRaw from '../../../main/resources/locales/en/translation/submitting-response-as-legal-representative.json';
import { mockRequest } from '../mocks/mockRequest';
import { mockResponse } from '../mocks/mockResponse';

describe('SubmittingResponseAsLegalRepController', () => {
  let controller: SubmittingResponseAsLegalRepController;

  const t = {
    commonJsonRaw,
    makeJsonRaw,
    submitJsonRaw,
  };

  beforeEach(() => {
    controller = new SubmittingResponseAsLegalRepController();
    jest.clearAllMocks();
  });

  it('should render the Submitting Response as Legal Representative page with correct data', () => {
    const response = mockResponse();
    const request = mockRequest({ t });

    controller.get(request, response);

    expect(response.render).toHaveBeenCalledWith(
      TranslationKeys.MAKING_RESPONSE_AS_LEGAL_REPRESENTATIVE,
      expect.objectContaining({
        createLink: expect.any(String),
        signInLink: expect.any(String),
      })
    );
  });

  it('should include MyHMCTS links in the rendered content', () => {
    const response = mockResponse();
    const request = mockRequest({ t });

    controller.get(request, response);

    expect(response.render).toHaveBeenCalled();
    const renderCall = (response.render as jest.Mock).mock.calls[0];
    const renderedData = renderCall[1];

    expect(renderedData.createLink).toContain('/register-org-new/register');
    expect(renderedData.signInLink).toBeDefined();
  });
});
