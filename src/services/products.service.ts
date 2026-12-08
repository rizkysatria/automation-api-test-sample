import { BaseService, type BaseServiceDependencies } from './base-service';

export class ProductsService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/products');
  }
}
