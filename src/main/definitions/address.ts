import { isContentCharsOrLessAndNotEmpty, isFieldFilledIn } from '../validators/validator';

import { FormFields, FormFieldsFn } from './form';
import { AnyRecord } from './util-types';

export const repAddressForm: FormFields | FormFieldsFn = {
  repAddressLine1: {
    id: 'repAddressLine1',
    type: 'text',
    label: (l: AnyRecord): string => l.addressLine1,
    classes: 'govuk-!-width-one-half',
    attributes: { maxLength: 100 },
    validator: isContentCharsOrLessAndNotEmpty(100),
  },
  repAddressLine2: {
    id: 'repAddressLine2',
    type: 'text',
    label: (l: AnyRecord): string => l.addressLine2,
    classes: 'govuk-!-width-one-half',
  },
  repAddressPostTown: {
    id: 'repAddressPostTown',
    type: 'text',
    label: (l: AnyRecord): string => l.townOrCity,
    classes: 'govuk-!-width-one-half',
    validator: isFieldFilledIn,
  },
  repAddressCountry: {
    id: 'repAddressCountry',
    type: 'text',
    label: (l: AnyRecord): string => l.country,
    classes: 'govuk-!-width-one-half',
    validator: isFieldFilledIn,
  },
  repAddressPostCode: {
    id: 'repAddressPostCode',
    type: 'text',
    label: (l: AnyRecord): string => l.postcodeOrAreaCode,
    classes: 'govuk-!-width-one-half',
  },
};
