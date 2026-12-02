export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const error = new Error('Validation failed');
      error.status = 422;
      error.code = 'VALIDATION_ERROR';
      error.issues = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      return next(error);
    }
    req.validated = result.data;
    next();
  };
}
