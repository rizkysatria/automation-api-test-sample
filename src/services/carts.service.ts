import { BaseService, type BaseServiceDependencies } from './base-service';

export class CartsService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/carts');
  }
}
