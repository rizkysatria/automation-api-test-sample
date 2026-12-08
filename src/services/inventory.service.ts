import { BaseService, type BaseServiceDependencies } from './base-service';

export class InventoryService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/inventory');
  }
}
