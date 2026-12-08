import { BaseService, type BaseServiceDependencies } from './base-service';

export class PaymentsService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/payments');
  }
}
