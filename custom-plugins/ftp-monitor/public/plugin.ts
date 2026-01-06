import { PluginInitializerContext } from '../../../src/core/public';







export class FtpMonitorPlugin {



  public setup(core: any) {



    core.application.register({



      id: 'ftpMonitor',



      title: 'FTP Monitor',



      order: 9000,



      



      mount: async (params: any) => {



        const { render } = await import('./mount');



        return render(core, params);



      },



    });



  }







  public start() {}



  public stop() {}



}







export function plugin(initializerContext: PluginInitializerContext) {



  return new FtpMonitorPlugin(initializerContext);



}
