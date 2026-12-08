import { BaseService, type BaseServiceDependencies } from './base-service';

export class AccountsService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/accounts');
  }
}
