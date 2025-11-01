function errorHandler(err, req, res, next) {
  // body-parser / raw-body JSON parse error
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      ok: false,
      error: 'Invalid JSON body. Make sure the request body is valid JSON (no comments or trailing text).'
    });
  }

  // Optional: handle JWT token errors more clearly
  if (err && err.name === 'JsonWebTokenError') {
    return res.status(401).json({ ok: false, error: 'Invalid token' });
  }

  console.error(err && err.stack ? err.stack : err);
  res.status(err.status || 500).json({ ok: false, error: err.message || 'Internal server error' });
}

module.exports = { errorHandler };