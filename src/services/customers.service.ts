import { BaseService, type BaseServiceDependencies } from './base-service';

export class CustomersService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/customers');
  }
}
