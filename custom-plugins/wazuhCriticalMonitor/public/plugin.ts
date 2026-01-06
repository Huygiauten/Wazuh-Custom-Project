


import React from 'react';



import { AppMountParameters, CoreSetup, CoreStart, Plugin } from '../../../src/core/public';



import { WazuhToolsTab } from './components/wazuh_tools_tab';







interface SetupDeps { discover: any; }







export class WazuhCriticalMonitorPlugin implements Plugin<any, any> {



  public setup(core: CoreSetup, { discover }: SetupDeps): any {



    if (discover?.docViews) {



        discover.docViews.addDocView({



            title: 'Wazuh Tools', order: 20,



            component: (props: any) => React.createElement(WazuhToolsTab, props),



        });



    }







    // 2. Register Sidebar App



    core.application.register({



      id: 'wazuhCriticalMonitor',



      title: 'Critical Alerts',



      order: 0,



      mount: async (params: AppMountParameters) => {



        const { renderApp } = await import('./application');



        return renderApp(core, params);



      },



    });



    return {};



  }







  public start(core: CoreStart): any {



    const updateBadge = async () => {



      try {



        const result = await core.http.get('/api/wazuh_critical_monitor/count');



        const count = result.count;







        const navLink = document.querySelector('a[href*="wazuhCriticalMonitor"]');



        



        if (navLink) {



           // @ts-ignore



           navLink.style.position = 'relative';







           let badge = navLink.querySelector('.wazuh-alert-badge');



           if (!badge) {



             badge = document.createElement('div');



             badge.className = 'wazuh-alert-badge';



             badge.setAttribute('style', 'position: absolute; top: 8px; right: 10px; background: #D32F2F; color: white; font-size: 11px; font-weight: bold; padding: 1px 6px; border-radius: 10px; box-shadow: 0 0 0 1px #fff; z-index: 10;');



             navLink.appendChild(badge);



           }







           if (count > 0) {



             badge.textContent = count > 99 ? '99+' : count;



             // @ts-ignore



             badge.style.display = 'block';



           } else {



             // @ts-ignore



             badge.style.display = 'none';



           }



        }



      } catch (e) {



        // console.error(e); 



      }



    };







    setInterval(updateBadge, 5000);



    setTimeout(updateBadge, 3000);







    return {};



  }



  public stop() {}



}



