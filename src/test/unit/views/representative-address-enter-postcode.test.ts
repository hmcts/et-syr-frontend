import { expect } from 'chai';
import request from 'supertest';

import { PageUrls } from '../../../main/definitions/constants';
import { mockApp } from '../mocks/mockApp';

const titleClass = 'govuk-heading-l';
const labelClass = 'govuk-label';
const expectedAddressPageHeader = 'Representative’s contact address';
const expectedEnterPostcode = 'Enter a UK postcode';
const buttonClass = 'govuk-button';
let htmlRes: Document;

describe('Rep Address Postcode enter page', () => {
  beforeAll(async () => {
    await request(
      mockApp({
        userCase: {
          addressEnterPostcode: 'LS12DE',
        },
      })
    )
      .get(PageUrls.REP_ADDRESS_ENTER_POSTCODE)
      .then(res => {
        htmlRes = new DOMParser().parseFromString(res.text, 'text/html');
      });
  });

  it('should display correct label', () => {
    const label = htmlRes.getElementsByClassName(labelClass);
    expect(label[0].innerHTML).contains(expectedEnterPostcode, 'label does not exist');
  });

  it('should display save and continue button', () => {
    const button = htmlRes.getElementsByClassName(buttonClass);
    expect(button[5].innerHTML).contains('Save and continue', 'Could not find the button');
  });

  it('should display Save as draft button', () => {
    const button = htmlRes.getElementsByClassName(buttonClass);
    expect(button[6].innerHTML).contains('Save as draft', 'Could not find the button');
  });

  it('should display correct heading', () => {
    const title = htmlRes.getElementsByClassName(titleClass);
    expect(title[0].innerHTML).contains(expectedAddressPageHeader, 'Page title does not exist');
  });
});
