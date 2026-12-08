import { BaseService, type BaseServiceDependencies } from './base-service';

export class EmployeesService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/employees');
  }
}
