


import React, { useEffect } from 'react';



import ReactDOM from 'react-dom';



import { CoreStart, AppMountParameters } from '../../../src/core/public';







const CriticalMonitorApp = ({ core }: { core: CoreStart }) => {



  useEffect(() => {



    const run = async () => {



      try {



        await core.http.post('/api/wazuh_critical_monitor/reset', { body: "{}" });



        



        const targetUrl = `/app/discover#/?_g=(filters:!(),refreshInterval:(pause:!t,value:0),time:(from:now-24h,to:now))&_a=(columns:!(_source),filters:!(('$state':(store:appState),meta:(alias:!n,disabled:!f,index:'wazuh-alerts-*',key:rule.level,negate:!f,params:(gte:10),type:range),query:(range:(rule.level:(gte:10))))),index:'wazuh-alerts-*',interval:auto,query:(language:kuery,query:''),sort:!(!('timestamp',desc)))`;



        



        window.location.href = targetUrl;



      } catch (e) {



        console.error(e);



      }



    };



    run();



  }, []);







  return (



    <div style={{ padding: 40, textAlign: 'center' }}>



       <h3>Redirecting to Critical Alerts...</h3>



    </div>



  );



};







export const renderApp = (core: CoreStart, { element }: AppMountParameters) => {



  ReactDOM.render(<CriticalMonitorApp core={core} />, element);



  return () => ReactDOM.unmountComponentAtNode(element);



};



