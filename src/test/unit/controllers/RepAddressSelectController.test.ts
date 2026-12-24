import * as app from '../../../main/address/index';
import RepAddressSelectController from '../../../main/controllers/RepAddressSelectController';
import { PageUrls, TranslationKeys, ValidationErrors } from '../../../main/definitions/constants';
import { mockCaseWithIdWithRespondents } from '../mocks/mockCaseWithId';
import { mockRequest } from '../mocks/mockRequest';
import { mockResponse } from '../mocks/mockResponse';
import { addressLookupResponse } from '../mocks/mockedAddressLookupResponse';

describe('RepAddressSelectController', () => {
  let controller: RepAddressSelectController;
  let response: ReturnType<typeof mockResponse>;
  let request: ReturnType<typeof mockRequest>;

  beforeEach(() => {
    jest.spyOn(app, 'getAddressesForPostcode').mockImplementation(() => Promise.resolve(addressLookupResponse));
    controller = new RepAddressSelectController();
    response = mockResponse();
    request = mockRequest({
      session: {
        userCase: {
          ...mockCaseWithIdWithRespondents,
          repAddresses: [
            {
              street1: 'street1',
              street2: 'street2',
              town: 'town',
              country: 'country',
              postcode: 'postcode',
            },
          ],
        },
      },
    });
    request.url = PageUrls.REP_ADDRESS_SELECT;
  });

  describe('GET method', () => {
    it('should render the Representative Address Select page with the correct form content', async () => {
      request.session.userCase.repAddressPostCode = 'TEST POSTCODE';

      await controller.get(request, response);

      expect(response.render).toHaveBeenCalledWith(
        TranslationKeys.REP_ADDRESS_SELECT,
        expect.objectContaining({
          addressManualUrl: '/representative-address-manual',
        })
      );
      expect(request.session.userCase.repAddressTypes[0].label).toBe('Several addresses found');
    });
  });

  describe('POST method', () => {
    it('should handle the post method with valid data', () => {
      request.body = {
        repAddressTypes: '0',
      };

      controller.post(request, response);

      expect(request.session.userCase.repAddressLine1).toBe(request.session.userCase.repAddresses[0].street1);
      expect(request.session.userCase.repAddressLine2).toBe(request.session.userCase.repAddresses[0].street2);
      expect(request.session.userCase.repAddressPostTown).toBe(request.session.userCase.repAddresses[0].town);
      expect(request.session.userCase.repAddressCountry).toBe(request.session.userCase.repAddresses[0].country);
      expect(request.session.userCase.repAddressPostCode).toBe(request.session.userCase.repAddresses[0].postcode);
    });
  });

  it('should set session error when no postcode is selected', () => {
    request.body = {
      repAddressTypes: '',
    };

    controller.post(request, response);

    expect(request.session.errors).toHaveLength(1);
    expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_ADDRESS_SELECT);
  });

  it('should have session error when respondent address not found', () => {
    request.body = {
      repAddressTypes: '1',
    };

    controller.post(request, response);

    expect(request.session.errors).toHaveLength(1);
    expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_ADDRESS_SELECT);
  });

  it('should have session error when respondent address not selected', () => {
    request.body = {
      repAddressTypes: 'dummy',
    };

    controller.post(request, response);

    expect(request.session.errors).toHaveLength(1);
    expect(request.session.errors[0].errorType).toEqual(ValidationErrors.ADDRESS_NOT_SELECTED);
    expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_ADDRESS_SELECT);
  });

  it('should have session error with invalid data', () => {
    request.body = {
      repAddressTypes: undefined,
    };

    controller.post(request, response);

    expect(request.session.errors).toHaveLength(1);
    expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_ADDRESS_SELECT);
  });
});
