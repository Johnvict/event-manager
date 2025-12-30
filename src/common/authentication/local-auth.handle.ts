import { v4 as uuidv4 } from 'uuid';
export function setContext({ req }) {
  const token = req.headers.authorization;
  const refreshToken = req.headers['x-refresh-token'];
  return {
    authorization: token || null,
    refreshToken: refreshToken || null,
    requestId: req.headers['x-request-id'] || uuidv4(),
  };
}
