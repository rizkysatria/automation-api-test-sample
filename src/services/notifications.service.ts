import { BaseService, type BaseServiceDependencies } from './base-service';

export class NotificationsService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/notifications');
  }
}
