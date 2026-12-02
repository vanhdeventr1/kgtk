import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

@Injectable()
export class ResponseHelper {
  success(data: any, statusCode: number, message = 'successfully response') {
    return { data: data ?? {}, statusCode: statusCode, message: message };
  }

  fail(error: any = '', statusCode: number) {
    const message =
      typeof error === 'string'
        ? error
        : error?.message ?? 'An error occurred';

    throw new HttpException(
      {
        statusCode,
        message,
        error: HttpStatus[statusCode] ?? 'Error',
      },
      statusCode,
    );
  }
}
