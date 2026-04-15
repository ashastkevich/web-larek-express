import BasicError from './basic-error';

class NotFoundError extends BasicError {
  constructor(message: string) {
    super(message, 404);
  }
}
export default NotFoundError;
