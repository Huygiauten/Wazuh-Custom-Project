import { schema } from '@osd/config-schema';



import { IRouter } from '../../../../src/core/server';export function defineRoutes(router: IRouter) {



  router.post(



    {



      path: '/api/ftp_monitor/get_flows',



      validate: {



        body: schema.object({



          ftpServerIp: schema.string(),



          timeRange: schema.string(),



        }),



      },



    },



    async (context, request, response) => {



      const { ftpServerIp, timeRange } = request.body;



      const client = context.core.opensearch.client.asCurrentUser;







      try {



        const result = await client.search({



          index: 'wazuh-alerts-*',



          body: {



            size: 1000, 



            query: {



              bool: {



                must: [



                  { range: { '@timestamp': { gte: timeRange } } },



                  {



                    bool: {



                      should: [



                        { match: { 'rule.groups': 'ftp_monitor' } },



                        { match: { 'rule.groups': 'ftp' } },



                        { terms: { 'rule.id': ['87105', '99901', '550', '553', '554'] } }



                      ],



                      minimum_should_match: 1



                    }



                  }



                ],



              },



            },



            aggs: {



              unique_srcips: { terms: { field: 'data.srcip', size: 50 } },



              unique_dstips: { terms: { field: 'data.dstip', size: 50 } }



            }



          },



        });







        const srcIps = result.body.aggregations.unique_srcips.buckets.map((b: any) => b.key);



        const dstIps = result.body.aggregations.unique_dstips.buckets.map((b: any) => b.key);







        const inboundSet = new Set<string>();



        const outboundSet = new Set<string>();







        srcIps.forEach((ip: string) => {



          if (ip && ip !== ftpServerIp) {



            inboundSet.add(ip); 

	  }
         });







        dstIps.forEach((ip: string) => {



          if (ip && ip !== ftpServerIp) {



            outboundSet.add(ip); 



          }



        });







        return response.ok({



          body: {



            inbound: Array.from(inboundSet),



            outbound: Array.from(outboundSet),



          },



        });



      } catch (error) {



        console.error(error);



        return response.customError({ statusCode: 500, body: 'Error fetching flows' });



      }



    }



  );



}
