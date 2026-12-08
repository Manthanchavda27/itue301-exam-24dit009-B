export default function errorHandler(error, request, response, _next) {
  if (response.headersSent) return;
  const status = error.status || (error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500);
  if (status === 500) console.error(error);
  response.status(status).json({ message: status === 500 ? 'Internal server error' : error.message });
}
