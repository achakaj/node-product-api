// Gestion centralisée des erreurs (déclaré en dernier dans l'application)
export const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    success: false,
    error: {
      status: statusCode,
      // on ne montre pas le détail d'une erreur interne au client
      message: statusCode === 500 ? 'Erreur interne du serveur' : err.message
    }
  });
};
