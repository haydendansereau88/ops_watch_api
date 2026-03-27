const validate = (schema, source = 'body') => (req, res, next) => {
  try {
    const parsed = schema.parse(req[source]);
    if (source !== 'query') {
      req[source] = parsed;
    }
    next();
  } catch (err) {
    next(err);
  }
};

export default validate;