import { app } from '../../../worker/src/index';
import type { Env } from '../../../worker/src/types';

export const onRequest = (context: {
  request: Request;
  env: Env;
  waitUntil: (p: Promise<unknown>) => void;
  passThroughOnException: () => void;
}) => {
  return app.fetch(context.request, context.env, context);
};
