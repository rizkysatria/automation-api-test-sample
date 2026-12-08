import { BaseService, type BaseServiceDependencies } from './base-service';

export class WebhooksService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/webhooks');
  }
}
