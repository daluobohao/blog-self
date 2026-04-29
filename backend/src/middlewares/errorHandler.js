function errorHandler(err, req, res, next) {
  console.error('Error:', err.message);
  console.error(err.stack);

  let statusCode = 500;
  let message = '服务器内部错误';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = err.message;
  } else if (err.name === 'UnauthorizedError') {
    statusCode = 401;
    message = '未授权访问';
  } else if (err.code === 'SQLITE_CONSTRAINT') {
    statusCode = 400;
    message = '数据已存在或违反约束';
  }

  res.status(statusCode).json({
    success: false,
    message: message,
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
}

function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: '请求的资源不存在'
  });
}

export { errorHandler, notFound };
