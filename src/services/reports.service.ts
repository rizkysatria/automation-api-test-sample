import { BaseService, type BaseServiceDependencies } from './base-service';

export class ReportsService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/reports');
  }
}
