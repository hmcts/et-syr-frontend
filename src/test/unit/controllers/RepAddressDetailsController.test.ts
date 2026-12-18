import RepAddressDetailsController from '../../../main/controllers/RepAddressDetailsController';
import { PageUrls, TranslationKeys } from '../../../main/definitions/constants';
import { mockRequest } from '../mocks/mockRequest';
import { mockResponse } from '../mocks/mockResponse';

describe('RepAddressDetailsController', () => {
  let controller: RepAddressDetailsController;
  let request: ReturnType<typeof mockRequest>;
  let response: ReturnType<typeof mockResponse>;

  beforeEach(() => {
    controller = new RepAddressDetailsController();
    request = mockRequest({});
    request.url = PageUrls.REP_ADDRESS_DETAILS;
    response = mockResponse();
  });

  describe('get()', () => {
    it('should render the Representative Address Details page', () => {
      controller.get(request, response);

      expect(response.render).toHaveBeenCalledWith(
        TranslationKeys.REP_ADDRESS_POSTCODE,
        expect.objectContaining({
          addressManualUrl: '/representative-address-manual',
        })
      );
    });

    it('should render the page when previous page passed postcode required error', () => {
      request.session.errors = [{ propertyName: 'repAddressPostCode', errorType: 'required' }];

      controller.get(request, response);

      expect(response.render).toHaveBeenCalledWith(
        TranslationKeys.REP_ADDRESS_POSTCODE,
        expect.objectContaining({
          addressManualUrl: '/representative-address-manual',
        })
      );
    });
  });

  describe('post()', () => {
    it('should redirect to the representative phone number page on valid submission', () => {
      request.body = {
        repAddressLine1: '1 The Street',
        repAddressLine2: '',
        repAddressPostTown: 'London',
        repAddressCountry: 'England',
        repAddressPostCode: 'SW1A 1AA',
      };

      controller.post(request, response);

      expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_PHONE_NUMBER);
      expect(request.session.errors).toHaveLength(0);
      expect(request.session.userCase.repAddressLine1).toBe(request.body.repAddressLine1);
      expect(request.session.userCase.repAddressLine2).toBe(request.body.repAddressLine2);
      expect(request.session.userCase.repAddressPostTown).toBe(request.body.repAddressPostTown);
      expect(request.session.userCase.repAddressCountry).toBe(request.body.repAddressCountry);
      expect(request.session.userCase.repAddressPostCode).toBe(request.body.repAddressPostCode);
    });

    it('should return a required error when address line 1 is empty', () => {
      request.body = {
        repAddressLine1: '',
        repAddressPostTown: 'London',
        repAddressCountry: 'England',
      };

      controller.post(request, response);

      expect(response.redirect).toHaveBeenCalledWith(request.url);
      expect(request.session.errors).toEqual(
        expect.arrayContaining([{ propertyName: 'repAddressLine1', errorType: 'required' }])
      );
    });

    it('should return a required error when town is empty', () => {
      request.body = {
        repAddressLine1: '1 The Street',
        repAddressPostTown: '',
        repAddressCountry: 'England',
      };

      controller.post(request, response);

      expect(response.redirect).toHaveBeenCalledWith(request.url);
      expect(request.session.errors).toEqual(
        expect.arrayContaining([{ propertyName: 'repAddressPostTown', errorType: 'required' }])
      );
    });

    it('should return a required error when country is empty', () => {
      request.body = {
        repAddressLine1: '1 The Street',
        repAddressPostTown: 'London',
        repAddressCountry: '',
      };

      controller.post(request, response);

      expect(response.redirect).toHaveBeenCalledWith(request.url);
      expect(request.session.errors).toEqual(
        expect.arrayContaining([{ propertyName: 'repAddressCountry', errorType: 'required' }])
      );
    });
  });
});
