import RepDetailsController from '../../../main/controllers/RepDetailsController';
import { PageUrls, TranslationKeys } from '../../../main/definitions/constants';
import { mockRequest } from '../mocks/mockRequest';
import { mockResponse } from '../mocks/mockResponse';

describe('Representative Details Controller', () => {
  const t = {
    'rep-details': {},
    common: {},
  };

  describe('get()', () => {
    it('should render the Representative Details page', () => {
      const controller = new RepDetailsController();
      const response = mockResponse();
      const request = mockRequest({ t });

      controller.get(request, response);

      expect(response.render).toHaveBeenCalledWith(TranslationKeys.REP_DETAILS, expect.objectContaining({ PageUrls }));
    });

    it('should render with existing session data pre-populated', () => {
      const controller = new RepDetailsController();
      const response = mockResponse();
      const request = mockRequest({
        t,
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
      const body = {
        repResponseTypeOfRep: 'Solicitor',
        repResponseOrgName: 'Smith & Co',
        repResponseName: 'Jane Smith',
      };
      const controller = new RepDetailsController();
      const req = mockRequest({ body });
      const res = mockResponse();

      controller.post(req, res);

      expect(res.redirect).toHaveBeenCalledWith(PageUrls.REP_ADDRESS_POSTCODE_ENTER);
      expect(req.session.errors).toHaveLength(0);
    });

    it('should save representative type to the session userCase', () => {
      const body = {
        repResponseTypeOfRep: 'Trade Union',
        repResponseOrgName: '',
        repResponseName: 'John Doe',
      };
      const controller = new RepDetailsController();
      const req = mockRequest({ body });
      const res = mockResponse();

      controller.post(req, res);

      expect(req.session.userCase).toMatchObject({
        repResponseTypeOfRep: 'Trade Union',
        repResponseName: 'John Doe',
      });
    });

    it('should save organisation name when provided', () => {
      const body = {
        repResponseTypeOfRep: 'Citizens Advice Bureau',
        repResponseOrgName: 'Citizens Advice Southwark',
        repResponseName: 'John Doe',
      };
      const controller = new RepDetailsController();
      const req = mockRequest({ body });
      const res = mockResponse();

      controller.post(req, res);

      expect(req.session.userCase).toMatchObject({
        repResponseOrgName: 'Citizens Advice Southwark',
      });
    });

    it('should return a required error when representative type is not selected', () => {
      const body = {
        repResponseTypeOfRep: '',
        repResponseOrgName: '',
        repResponseName: 'Jane Smith',
      };
      const controller = new RepDetailsController();
      const req = mockRequest({ body });
      const res = mockResponse();

      controller.post(req, res);

      expect(res.redirect).toHaveBeenCalledWith(PageUrls.REP_DETAILS);
      expect(req.session.errors).toEqual([{ propertyName: 'repResponseTypeOfRep', errorType: 'required' }]);
    });

    it('should return a required error when representative name is empty', () => {
      const body = {
        repResponseTypeOfRep: 'Solicitor',
        repResponseOrgName: '',
        repResponseName: '',
      };
      const controller = new RepDetailsController();
      const req = mockRequest({ body });
      const res = mockResponse();

      controller.post(req, res);

      expect(res.redirect).toHaveBeenCalledWith(PageUrls.REP_DETAILS);
      expect(req.session.errors).toEqual([{ propertyName: 'repResponseName', errorType: 'required' }]);
    });

    it('should return errors for both required fields when both are empty', () => {
      const body = {
        repResponseTypeOfRep: '',
        repResponseOrgName: '',
        repResponseName: '',
      };
      const controller = new RepDetailsController();
      const req = mockRequest({ body });
      const res = mockResponse();

      controller.post(req, res);

      expect(res.redirect).toHaveBeenCalledWith(PageUrls.REP_DETAILS);
      expect(req.session.errors).toHaveLength(2);
      expect(req.session.errors).toEqual(
        expect.arrayContaining([
          { propertyName: 'repResponseTypeOfRep', errorType: 'required' },
          { propertyName: 'repResponseName', errorType: 'required' },
        ])
      );
    });

    it('should succeed without organisation name as it is optional', () => {
      const body = {
        repResponseTypeOfRep: 'Private Individual',
        repResponseOrgName: '',
        repResponseName: 'Bob Jones',
      };
      const controller = new RepDetailsController();
      const req = mockRequest({ body });
      const res = mockResponse();

      controller.post(req, res);

      expect(res.redirect).toHaveBeenCalledWith(PageUrls.REP_ADDRESS_POSTCODE_ENTER);
      expect(req.session.errors).toHaveLength(0);
    });
  });
});
