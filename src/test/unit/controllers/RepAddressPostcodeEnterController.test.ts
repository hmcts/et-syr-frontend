import RepAddressPostcodeEnterController from '../../../main/controllers/RepAddressPostcodeEnterController';
import { PageUrls, TranslationKeys } from '../../../main/definitions/constants';
import { saveAndContinueButton, saveForLaterButton } from '../../../main/definitions/radios';
import { isValidUKPostcode } from '../../../main/validators/address_validator';
import { mockRequest } from '../mocks/mockRequest';
import { mockResponse } from '../mocks/mockResponse';

jest.mock('../../../main/helpers/CaseHelpers');
jest.mock('../../../main/validators/address_validator');

describe('RepAddressPostcodeEnterController', () => {
  let controller: RepAddressPostcodeEnterController;
  let response: ReturnType<typeof mockResponse>;
  let request: ReturnType<typeof mockRequest>;
  let translationMock: Record<string, string>;

  beforeEach(() => {
    controller = new RepAddressPostcodeEnterController();
    response = mockResponse();
    request = mockRequest({
      session: {
        userCase: {},
      },
    });

    translationMock = {
      enterPostcode: 'Enter postcode',
      findAddress: 'Find address',
    };

    // Mock translation function
    (request.t as unknown as jest.Mock).mockReturnValue(translationMock);

    // Mock validator
    (isValidUKPostcode as jest.Mock).mockReturnValue(true);
  });

  describe('GET method', () => {
    it('should render the Representative Enter Postcode page with the correct form content', async () => {
      await controller.get(request, response);

      expect(response.render).toHaveBeenCalledWith(
        TranslationKeys.REP_ADDRESS_ENTER_POSTCODE,
        expect.objectContaining({
          form: expect.objectContaining({
            fields: expect.objectContaining({
              repAddressPostCode: expect.objectContaining({
                id: 'repAddressPostCode',
                type: 'text',
                label: expect.any(Function), // Label is a function
                classes: 'govuk-!-width-one-half',
                attributes: expect.objectContaining({
                  maxLength: 14,
                  autocomplete: 'postal-code',
                }),
                validator: expect.any(Function), // Validator is a function
              }),
            }),
            submit: saveAndContinueButton,
            saveForLater: saveForLaterButton,
          }),
          liveOutsideUKLink: PageUrls.REP_ADDRESS_OUTSIDE_UK,
        })
      );
    });
  });

  describe('POST method', () => {
    it('should redirect to select post code page', async () => {
      (isValidUKPostcode as jest.Mock).mockReturnValue(false);
      request.body = {
        repAddressPostCode: 'SW1A 1AA',
      };

      await controller.post(request, response);

      // Ensure response is redirected to the right url
      expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_ADDRESS_SELECT);
    });

    it('should handle invalid postcode data by calling the validator', async () => {
      request.body = {
        repAddressPostCode: '123456789009876543211234567890',
      };

      await controller.post(request, response);

      // Ensure session has at least 1 error
      expect(request.session.errors).toHaveLength(1);
    });
  });
});
