export function errorHandler(err, _req, res, _next) {
  console.error(err);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File too large (max 50MB)' });
  }

  if (err.message === 'Only image and video files are allowed') {
    return res.status(400).json({ success: false, message: err.message });
  }

  const status = err.status || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    success: false,
    message,
    ...(err.errors && { errors: err.errors }),
  });
}

export function notFoundHandler(_req, res) {
  res.status(404).json({ success: false, message: 'Route not found' });
}
