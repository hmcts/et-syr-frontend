import RepDetailsController from '../../../main/controllers/RepDetailsController';
import { PageUrls, TranslationKeys } from '../../../main/definitions/constants';
import { mockRequest } from '../mocks/mockRequest';
import { mockResponse } from '../mocks/mockResponse';

describe('Representative Details Controller', () => {
  let controller: RepDetailsController;
  let response: ReturnType<typeof mockResponse>;
  let request: ReturnType<typeof mockRequest>;

  beforeEach(() => {
    controller = new RepDetailsController();
    response = mockResponse();
    request = mockRequest({});
    request.url = PageUrls.REP_DETAILS;
  });

  describe('get()', () => {
    it('should render the Representative Details page', () => {
      controller.get(request, response);
      expect(response.render).toHaveBeenCalledWith(TranslationKeys.REP_DETAILS, expect.objectContaining({ PageUrls }));
    });

    it('should render with existing session data pre-populated', () => {
      request = mockRequest({
        userCase: {
          repResponseTypeOfRep: 'Solicitor',
          repResponseOrgName: 'Smith & Co',
          repResponseName: 'Jane Smith',
        },
      });

      controller.get(request, response);

      expect(response.render).toHaveBeenCalledWith(TranslationKeys.REP_DETAILS, expect.objectContaining({ PageUrls }));
    });
  });

  describe('post()', () => {
    it('should redirect to the representative details page when all required fields are valid', () => {
      request.body = {
        repResponseTypeOfRep: 'Solicitor',
        repResponseOrgName: 'Smith & Co',
        repResponseName: 'Jane Smith',
      };

      controller.post(request, response);

      expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_ADDRESS_POSTCODE);
      expect(request.session.errors).toHaveLength(0);
    });

    it('should save representative type to the session userCase', () => {
      request.body = {
        repResponseTypeOfRep: 'Trade Union',
        repResponseOrgName: '',
        repResponseName: 'John Doe',
      };

      controller.post(request, response);

      expect(request.session.userCase).toMatchObject({
        repResponseTypeOfRep: 'Trade Union',
        repResponseName: 'John Doe',
      });
    });

    it('should save organisation name when provided', () => {
      request.body = {
        repResponseTypeOfRep: 'Citizens Advice Bureau',
        repResponseOrgName: 'Citizens Advice Southwark',
        repResponseName: 'John Doe',
      };

      controller.post(request, response);

      expect(request.session.userCase).toMatchObject({
        repResponseOrgName: 'Citizens Advice Southwark',
      });
    });

    it('should return a required error when representative type is not selected', () => {
      request.body = {
        repResponseTypeOfRep: '',
        repResponseOrgName: '',
        repResponseName: 'Jane Smith',
      };

      controller.post(request, response);

      expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_DETAILS);
      expect(request.session.errors).toEqual([{ propertyName: 'repResponseTypeOfRep', errorType: 'required' }]);
    });

    it('should return a required error when representative name is empty', () => {
      request.body = {
        repResponseTypeOfRep: 'Solicitor',
        repResponseOrgName: '',
        repResponseName: '',
      };

      controller.post(request, response);

      expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_DETAILS);
      expect(request.session.errors).toEqual([{ propertyName: 'repResponseName', errorType: 'required' }]);
    });

    it('should return errors for both required fields when both are empty', () => {
      request.body = {
        repResponseTypeOfRep: '',
        repResponseOrgName: '',
        repResponseName: '',
      };

      controller.post(request, response);

      expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_DETAILS);
      expect(request.session.errors).toHaveLength(2);
      expect(request.session.errors).toEqual(
        expect.arrayContaining([
          { propertyName: 'repResponseTypeOfRep', errorType: 'required' },
          { propertyName: 'repResponseName', errorType: 'required' },
        ])
      );
    });

    it('should succeed without organisation name as it is optional', () => {
      request.body = {
        repResponseTypeOfRep: 'Private Individual',
        repResponseOrgName: '',
        repResponseName: 'Bob Jones',
      };

      controller.post(request, response);

      expect(response.redirect).toHaveBeenCalledWith(PageUrls.REP_ADDRESS_POSTCODE);
      expect(request.session.errors).toHaveLength(0);
    });
  });
});
