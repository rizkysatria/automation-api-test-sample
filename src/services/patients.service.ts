import { BaseService, type BaseServiceDependencies } from './base-service';

export class PatientsService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/patients');
  }
}
