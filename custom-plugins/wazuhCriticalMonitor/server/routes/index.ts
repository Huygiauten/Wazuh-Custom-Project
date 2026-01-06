


import { IRouter } from '../../../../src/core/server';



import { schema } from '@osd/config-schema';



import https from 'https';







const VT_API_KEY = '945c5259c17584412acbdfb43f5bde439030c748c3c27be00e327b5ffb3e7922';







export function defineRoutes(router: IRouter) {



  const INDEX_STATE = '.wazuh-monitor-state'; 



  const INDEX_ALERTS = 'wazuh-alerts-*';







  router.post(



    {



      path: '/api/wazuh_critical_monitor/reset',



      validate: { body: schema.any() },



    },



    async (context, request, response) => {



      const client = context.core.opensearch.client.asCurrentUser;



      const now = new Date().toISOString();



      



      try {



        await client.index({



          index: INDEX_STATE,



          id: 'global_last_view',



          body: { last_view_time: now },



          refresh: true,



        });



        return response.ok({ body: { time: now } });



      } catch (error) {



        return response.customError({ statusCode: 500, body: 'Error saving state' });



      }



    }



  );







  router.get(



    {



      path: '/api/wazuh_critical_monitor/count',



      validate: false,



    },



    async (context, request, response) => {



      const client = context.core.opensearch.client.asCurrentUser;



      let lastView = 'now-1d'; 







      try {



        



        const stateDoc = await client.get({ index: INDEX_STATE, id: 'global_last_view' });



        if (stateDoc.body._source) {



          // @ts-ignore



          lastView = stateDoc.body._source.last_view_time;



        }



      } catch (e) { }







      try {



        const countRes = await client.count({



          index: INDEX_ALERTS,



          body: {



            query: {



              bool: {



                filter: [



                  { range: { "rule.level": { gte: 10 } } },



                  { range: { "timestamp": { gt: lastView } } }



                ]



              }



            }



          }



        });



        return response.ok({ body: { count: countRes.body.count } });



      } catch (error) {



        return response.ok({ body: { count: 0 } });



      }



    }



  );







  router.get(



    {



      path: '/api/wazuh_critical_monitor/reputation',



      validate: {



        query: schema.object({ value: schema.string(), type: schema.string() }),



      },



    },



    async (context, request, response) => {



      const { value, type } = request.query;



      let vtPath = (type === 'ip') ? `/api/v3/ip_addresses/${value}` : `/api/v3/files/${value}`;







      return new Promise((resolve) => {



        const options = {



          hostname: 'www.virustotal.com', path: vtPath, method: 'GET',



          headers: { 'x-apikey': VT_API_KEY, 'Accept': 'application/json' }



        };



        const req = https.request(options, (res) => {



          let data = '';



          res.on('data', (c) => data += c);



          res.on('end', () => {



             if (res.statusCode === 200) {



                 const json = JSON.parse(data);



                 resolve(response.ok({ body: { data: json.data?.attributes?.last_analysis_stats, permalink: json.data?.links?.self } }));



             } else {



                 resolve(response.ok({ body: { not_found: true } }));



             }



          });



        });



        req.on('error', (e) => resolve(response.internalError({ body: e.message })));



        req.end();



      });



    }



  );



}



