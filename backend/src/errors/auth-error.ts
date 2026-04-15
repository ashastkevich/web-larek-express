import BasicError from './basic-error';

class AuthError extends BasicError {
  constructor(message: string) {
    super(message, 401);
  }
}
export default AuthError;
