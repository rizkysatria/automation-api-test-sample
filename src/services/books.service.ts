import { BaseService, type BaseServiceDependencies } from './base-service';

export class BooksService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/books');
  }
}
