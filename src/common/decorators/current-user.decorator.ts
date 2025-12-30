import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    const graphqlContext = GqlExecutionContext.create(context);
    const request = graphqlContext.getContext().req;
    return request.user;
  },
);
