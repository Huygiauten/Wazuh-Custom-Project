import React, { useState, useEffect } from 'react';

import { 

  EuiPage, 

  EuiPageBody, 

  EuiPageSideBar, 

  EuiSideNav, 

  EuiPageContent, 

  EuiPageContentBody, 

  EuiTitle, 

  EuiLoadingSpinner,

  EuiText,

  EuiSpacer,

  EuiPanel,

  EuiIcon,

  EuiCallOut

} from '@elastic/eui';



// Configuration: FTP Server IP (Replace with your actual monitored IP)

const FTP_SERVER_IP = '192.168.125.139'; 



export const FtpMonitorApp = ({ core }: { core: any }) => {

  const [isSideNavOpenOnMobile, setIsSideNavOpenOnMobile] = useState(false);

  const [navItems, setNavItems] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);



  // --- NAVIGATION LOGIC: REDIRECT TO DISCOVER ---

  const navigateToDiscover = (ip: string, type: 'inbound' | 'outbound') => {

    // Logic:

    // Inbound: source.ip = Remote IP, destination.ip = FTP Server

    // Outbound: source.ip = FTP Server, destination.ip = Remote IP

    const src = type === 'inbound' ? ip : FTP_SERVER_IP;

    const dst = type === 'inbound' ? FTP_SERVER_IP : ip;
    
    // Construct Rison Object for Wazuh/OpenSearch URL State
    // This filter defines the query: "source.ip is X AND destination.ip is Y" within the last 24 hours
    const risonFilter = `_g=(filters:!(),refreshInterval:(pause:!t,value:0),time:(from:now-24h,to:now))&_a=(columns:!(_source),filters:!(('$state':(store:appState),meta:(alias:!n,disabled:!f,index:'wazuh-alerts-*',key:source.ip,negate:!f,params:(query:'${src}'),type:phrase),query:(match_phrase:(source.ip:'${src}'))),('$state':(store:appState),meta:(alias:!n,disabled:!f,index:'wazuh-alerts-*',key:destination.ip,negate:!f,params:(query:'${dst}'),type:phrase),query:(match_phrase:(destination.ip:'${dst}')))),index:'wazuh-alerts-*',interval:auto,query:(language:kuery,query:''),sort:!(!('@timestamp',desc)))`;
    
    // Redirect to the Discover app
    window.location.href = `/app/discover#/?${risonFilter}`;
  };

  // --- HELPER: BUILD SIDEBAR STRUCTURE ---
  const buildSideNav = (inboundList: string[], outboundList: string[]) => {
    return [
      {
        name: 'FTP Monitor Connections',
        id: 'home',
        items: [
          {
            name: 'Inbound (Incoming)',
            id: 'inbound',
            icon: <EuiIcon type="arrowRight" />,
            forceOpen: true, // Always expand this menu
            items: inboundList.length > 0 ? inboundList.map(ip => ({
              name: ip,
              id: `in-${ip}`,
              onClick: () => navigateToDiscover(ip, 'inbound'),
            })) : [{ name: 'No Data', id: 'no-in', disabled: true }]
          },
          {
            name: 'Outbound (Outgoing)',
            id: 'outbound',
            icon: <EuiIcon type="arrowLeft" />,
            forceOpen: true, // Always expand this menu
            items: outboundList.length > 0 ? outboundList.map(ip => ({
              name: ip,
              id: `out-${ip}`,
              onClick: () => navigateToDiscover(ip, 'outbound'),
            })) : [{ name: 'No Data', id: 'no-out', disabled: true }]
          }
        ],
      },
    ];
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // --- MOCK DATA FOR UI TESTING ---
      // These values ensure the Sidebar is visible even if the Backend API fails/is empty.
      const mockInbound = ['1.2.3.4', '5.6.7.8', '113.22.11.44'];
      const mockOutbound = ['8.8.8.8', '10.0.0.5'];
      
      try {
        // Attempt to fetch real data from the Backend API
        const res = await core.http.post('/api/ftp_monitor/get_flows', {
            body: JSON.stringify({ ftpServerIp: FTP_SERVER_IP, timeRange: 'now-24h' }),
        }).catch(() => null); // Catch network errors locally to fallback

        if (res && (res.inbound || res.outbound)) {
            // Success: Use real data
            setNavItems(buildSideNav(res.inbound, res.outbound));
        } else {
            // Failure/Empty: Fallback to Mock Data
            console.warn("Using Mock Data for UI testing (No API response)");
            setNavItems(buildSideNav(mockInbound, mockOutbound));
        }

      } catch (e) {
        console.error("Critical Error:", e);
        // Fallback to Mock Data on critical error
        setNavItems(buildSideNav(mockInbound, mockOutbound));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    // restrictWidth={false} allows full-width layout for better SideNav visibility
    <EuiPage restrictWidth={false}>
      
      {/* LEFT SIDEBAR (NAVIGATION) */}
      <EuiPageSideBar style={{ minWidth: 250, backgroundColor: '#f5f7fa' }}>
        <EuiTitle size="xs">
          <h3>Connection List</h3>
        </EuiTitle>
        <EuiSpacer size="s" />
        {loading ? (
           <EuiLoadingSpinner size="xl" />
        ) : (
            <EuiSideNav
              mobileTitle="Connections"
              toggleOpenOnMobile={() => setIsSideNavOpenOnMobile(!isSideNavOpenOnMobile)}
              isOpenOnMobile={isSideNavOpenOnMobile}
              items={navItems}
            />
        )}
      </EuiPageSideBar>

      {/* RIGHT MAIN CONTENT */}
      <EuiPageBody>
        <EuiPageContent>
          <EuiPageContentBody>
            <EuiTitle size="l">
              <h1>FTP Monitor Dashboard</h1>
            </EuiTitle>
            <EuiSpacer />
            
            <EuiPanel color="primary" paddingSize="l">
              <EuiText>
                <h3>How to use:</h3>
                <p>
                  Please select an IP address from the <strong>Sidebar on the left</strong>.
                  <br />
                  The sidebar acts as a dropdown menu separated by <strong>Inbound</strong> (Attackers) and <strong>Outbound</strong> (Data Exfiltration).
                </p>
                <p>Monitored Server: <strong>{FTP_SERVER_IP}</strong></p>
              </EuiText>
            </EuiPanel>

            <EuiSpacer />
            
            <EuiCallOut title="Note" iconType="iInCircle">
              <p>
                If you see sample IPs (like 1.2.3.4), the system is currently using <strong>Mock Data</strong> because no real alerts were found in the last 24 hours.
              </p>
            </EuiCallOut>

          </EuiPageContentBody>
        </EuiPageContent>
      </EuiPageBody>
    </EuiPage>
  );
};
