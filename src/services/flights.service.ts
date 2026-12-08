import { BaseService, type BaseServiceDependencies } from './base-service';

export class FlightsService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/flights');
  }
}
