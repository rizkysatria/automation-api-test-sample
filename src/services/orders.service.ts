import { BaseService, type BaseServiceDependencies } from './base-service';

export class OrdersService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/orders');
  }
}
