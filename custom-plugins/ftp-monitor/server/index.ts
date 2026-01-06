import { PluginInitializerContext, CoreSetup, CoreStart, Plugin } from '../../../src/core/server';

import { defineRoutes } from './routes';



export class FtpMonitorPlugin implements Plugin<any, any> {

  constructor(private readonly initializerContext: PluginInitializerContext) {}



  public setup(core: CoreSetup) {

    const router = core.http.createRouter();

    defineRoutes(router);

    return {};

  }



  public start(core: CoreStart) {

    return {};

  }

  public stop() {}

}



export function plugin(initializerContext: PluginInitializerContext) {

  return new FtpMonitorPlugin(initializerContext);

}
