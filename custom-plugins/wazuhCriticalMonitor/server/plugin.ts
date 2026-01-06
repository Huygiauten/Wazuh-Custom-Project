import {
  PluginInitializerContext,
  CoreSetup,
  CoreStart,
  Plugin,
  Logger,
} from '../../../src/core/server';

import { defineRoutes } from './routes';

export class WazuhCriticalMonitorPlugin
  implements Plugin<void, void> {
  private readonly logger: Logger;

  constructor(initializerContext: PluginInitializerContext) {
    this.logger = initializerContext.logger.get();
  }

  public setup(core: CoreSetup) {
    this.logger.info('WazuhCriticalMonitor: Setting up Server');
    const router = core.http.createRouter();
    defineRoutes(router);
    return {};
  }

  public start(core: CoreStart) {
    this.logger.info('WazuhCriticalMonitor: Started Server');
    return {};
  }
  public stop() {}
}
