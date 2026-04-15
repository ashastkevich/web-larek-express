import BasicError from './basic-error';

class ConflictError extends BasicError {
  constructor(message: string) {
    super(message, 409);
  }
}
export default ConflictError;
