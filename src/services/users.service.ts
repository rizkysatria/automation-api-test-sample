import { BaseService, type BaseServiceDependencies } from './base-service';

export class UsersService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/users');
  }
}
