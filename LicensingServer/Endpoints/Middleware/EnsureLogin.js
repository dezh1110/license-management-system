function ensureLogin(request, response, next) {
    const authorizationHeader =
        request.headers.authorization;

    if (!authorizationHeader) {
        return response.status(401).json(
            {
                message: 'Unauthorized'
            });
    }

    const expectedToken =
        'admin-secret-token';

    const receivedToken =
        authorizationHeader.replace(
            'Bearer ',
            ''
        );

    if (receivedToken !== expectedToken) {
        return response.status(403).json(
            {
                message: 'Forbidden'
            });
    }

    next();
}

module.exports =
{
    ensureLogin
};