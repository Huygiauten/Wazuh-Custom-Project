import React from 'react';



import ReactDOM from 'react-dom';



import { FtpMonitorApp } from './application'; 







export const render = (core: any, { element }: any) => {



  ReactDOM.render(<FtpMonitorApp core={core} />, element);



  return () => ReactDOM.unmountComponentAtNode(element);



};
