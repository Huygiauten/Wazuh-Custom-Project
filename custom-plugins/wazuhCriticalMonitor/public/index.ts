import { PluginInitializerContext } from '../../../src/core/public';
import { WazuhCriticalMonitorPlugin } from './plugin';
export function plugin(initializerContext: PluginInitializerContext) {
  return new WazuhCriticalMonitorPlugin(initializerContext);
}
