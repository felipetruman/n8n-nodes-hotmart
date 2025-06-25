/**
 * Test Data Builder para Erros da API Hotmart
 */

export interface HotmartError {
  code: string;
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
  status?: number;
}

export class HotmartErrorBuilder {
  private error: HotmartError = {
    code: 'UNKNOWN_ERROR',
    message: 'An unknown error occurred',
    status: 500,
  };

  withCode(code: string): this {
    this.error.code = code;
    return this;
  }

  withMessage(message: string): this {
    this.error.message = message;
    return this;
  }

  withStatus(status: number): this {
    this.error.status = status;
    return this;
  }

  withFieldErrors(errors: Array<{ field: string; message: string }>): this {
    this.error.errors = errors;
    return this;
  }

  unauthorized(): this {
    return this
      .withCode('UNAUTHORIZED')
      .withMessage('Authentication required')
      .withStatus(401);
  }

  forbidden(): this {
    return this
      .withCode('FORBIDDEN')
      .withMessage('Access denied')
      .withStatus(403);
  }

  notFound(resource: string = 'Resource'): this {
    return this
      .withCode('NOT_FOUND')
      .withMessage(`${resource} not found`)
      .withStatus(404);
  }

  validationError(errors?: Array<{ field: string; message: string }>): this {
    this.withCode('VALIDATION_ERROR')
      .withMessage('Validation failed')
      .withStatus(400);
    
    if (errors) {
      this.withFieldErrors(errors);
    }
    
    return this;
  }

  rateLimitExceeded(): this {
    return this
      .withCode('RATE_LIMIT_EXCEEDED')
      .withMessage('Too many requests')
      .withStatus(429);
  }

  serverError(): this {
    return this
      .withCode('INTERNAL_SERVER_ERROR')
      .withMessage('Internal server error')
      .withStatus(500);
  }

  /**
   * Cria erro de validação com campos específicos
   */
  static validationWithFields(fields: { [key: string]: string }): HotmartError {
    const errors = Object.entries(fields).map(([field, message]) => ({
      field,
      message,
    }));

    return new HotmartErrorBuilder()
      .validationError(errors)
      .build();
  }

  /**
   * Cria erros comuns da API Hotmart
   */
  static commonApiErrors(): HotmartError[] {
    return [
      new HotmartErrorBuilder().unauthorized().build(),
      new HotmartErrorBuilder().forbidden().build(),
      new HotmartErrorBuilder().notFound('Product').build(),
      new HotmartErrorBuilder().validationError().build(),
      new HotmartErrorBuilder().rateLimitExceeded().build(),
      new HotmartErrorBuilder().serverError().build(),
    ];
  }

  build(): HotmartError {
    return { ...this.error };
  }
}