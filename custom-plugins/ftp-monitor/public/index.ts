import { PluginInitializerContext } from '../../../src/core/public';

import { FtpMonitorPlugin } from './plugin';



export function plugin(initializerContext: PluginInitializerContext) {

  return new FtpMonitorPlugin();

}
