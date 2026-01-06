
import { PluginInitializerContext } from '../../../src/core/server';

import { WazuhCriticalMonitorPlugin } from './plugin';



export function plugin(initializerContext: PluginInitializerContext) {

  return new WazuhCriticalMonitorPlugin(initializerContext);

}

