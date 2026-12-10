import * as z from 'zod';
import {getErrorMessage} from './error-utils';

export const customErrorMap: z.ZodErrorMap = (issue) => {
  const path = issue.path ?? [];
  const fieldName = path[path.length - 1]?.toString() || 'campo';

  switch (issue.code) {
    case 'invalid_value':
    case 'invalid_type': {
      if (
          issue.code === 'invalid_value' ||
          issue.input === undefined ||
          issue.input === null
      ) {
        return { message: getErrorMessage('required', { field: fieldName }) };
      }
      return undefined;
    }

    case 'invalid_format': {
      const code = issue.format === 'email' ? 'invalid_email' : 'invalid_string';
      return { message: getErrorMessage(code, { field: fieldName }) };
    }

    case 'too_small': {
      const minimum = Number(issue.minimum ?? 0);

      if (minimum === 1) {
        return { message: getErrorMessage('required', { field: fieldName }) };
      }

      return {
        message: getErrorMessage('too_small', {
          min: minimum.toString(),
          field: fieldName,
        }),
      };
    }

    case 'too_big': {
      const maximum = Number(issue.maximum ?? 0);
      return {
        message: getErrorMessage('too_big', {
          max: maximum.toString(),
          field: fieldName,
        }),
      };
    }

    default:
      return undefined;
  }
};