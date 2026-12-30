import RepAddressPostcodeController from '../../../main/controllers/RepAddressPostcodeController';
import { PageUrls, TranslationKeys } from '../../../main/definitions/constants';
import { saveAndContinueButton, saveForLaterButton } from '../../../main/definitions/radios';
import { mockRequest } from '../mocks/mockRequest';
import { mockResponse } from '../mocks/mockResponse';

describe('RepAddressPostcodeEnterController', () => {
  let controller: RepAddressPostcodeController;
  let response: ReturnType<typeof mockResponse>;
  let request: ReturnType<typeof mockRequest>;

  beforeEach(() => {
    controller = new RepAddressPostcodeController();
    response = mockResponse();
    request = mockRequest({});
    request.url = PageUrls.REP_ADDRESS_POSTCODE;
  });

  describe('GET method', () => {
    it('should render the Representative Enter Postcode page with the correct form content', () => {
      controller.get(request, response);

      expect(response.render).toHaveBeenCalledWith(
        TranslationKeys.REP_ADDRESS_POSTCODE,
        expect.objectContaining({
          form: expect.objectContaining({
            fields: expect.objectContaining({
              repAddressPostCode: expect.objectContaining({
                id: 'repAddressPostCode',
                type: 'text',
                label: expect.any(Function),
                classes: 'govuk-!-width-one-half',
                attributes: expect.objectContaining({
                  maxLength: 14,
                  autocomplete: 'postal-code',
                }),
                validator: expect.any(Function),
              }),
            }),
            submit: saveAndContinueButton,
            saveForLater: saveForLaterButton,
          }),
          addressManualUrl: PageUrls.REP_ADDRESS_MANUAL,
        })
      );
    });
  });

  describe('POST method', () => {
    it('should redirect to select address page when isValidUKPostcode is false', () => {
      request.body = {
        repAddressPostCode: 'SW1A 1AA',
      };

      controller.post(request, response);

      expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_ADDRESS_SELECT);
      expect(request.session.errors).toHaveLength(0);
      expect(request.session.userCase.repAddressPostCode).toBe('SW1A 1AA');
    });

    it('should redirect to postcode page when repAddressPostCode is empty', () => {
      request.body = {
        repAddressPostCode: '',
      };

      controller.post(request, response);

      expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_ADDRESS_POSTCODE);
      expect(request.session.errors).toHaveLength(1);
      expect(request.session.errors).toEqual([{ propertyName: 'repAddressPostCode', errorType: 'required' }]);
      expect(request.session.userCase.repAddressPostCode).toBeUndefined();
    });

    it('should redirect to postcode page when repAddressPostCode is invalid', () => {
      request.body = {
        repAddressPostCode: '123456789009876543211234567890',
      };

      controller.post(request, response);

      expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_ADDRESS_POSTCODE);
      expect(request.session.errors).toHaveLength(1);
      expect(request.session.errors).toEqual([{ propertyName: 'repAddressPostCode', errorType: 'invalid' }]);
      expect(request.session.userCase.repAddressPostCode).toBeUndefined();
    });
  });
});
