import React, { useState, useEffect } from 'react';
import { EuiButton, EuiCodeBlock, EuiDescriptionList, EuiDescriptionListTitle, EuiDescriptionListDescription, EuiSpacer, EuiTitle, EuiCallOut, EuiFlexGroup, EuiFlexItem, EuiBadge, EuiLoadingSpinner } from '@elastic/eui';

// Regex
const IP_REGEX = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
const MD5_REGEX = /^[a-fA-F0-9]{32}$/;
const SHA256_REGEX = /^[a-fA-F0-9]{64}$/;

const identifyType = (key: string, value: string) => {
  if (IP_REGEX.test(value)) return 'ip';
  if (MD5_REGEX.test(value)) return 'hash';
  if (SHA256_REGEX.test(value)) return 'hash';
  const k = key.toLowerCase();
  if (k.includes('md5') || k.includes('sha256') || k.includes('hash')) return 'hash';
  if (k.includes('ip') && !k.includes('geoip')) return 'ip';
  return null;
};

const extractFields = (source: any) => {
  const fields: { key: string; value: string; type: string }[] = [];
  if (!source) return fields;
  const traverse = (obj: any, prefix: string) => {
    Object.keys(obj).forEach((key) => {
        const val = obj[key];
        const curKey = prefix ? `${prefix}.${key}` : key;
        if (typeof val === 'string') {
            const t = identifyType(curKey, val) || 'string';
            fields.push({ key: curKey, value: val, type: t });
        } else if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
            traverse(val, curKey);
        }
    });
  };
  traverse(source, '');
  return fields;
};

// Component Result
const ReputationResult = ({ data }: { data: any }) => {
    if (data.not_found) return <EuiCallOut color="warning">Not Found in VirusTotal.</EuiCallOut>;
    const { malicious, suspicious, harmless, permalink } = data.data || {};
    const isBad = malicious > 0;
    return (
        <EuiCallOut title={isBad ? "MALICIOUS!" : "Clean"} color={isBad ? "danger" : "success"}>
            <EuiFlexGroup>
                <EuiFlexItem grow={false}><EuiBadge color="danger">{malicious} Malicious</EuiBadge></EuiFlexItem>
                <EuiFlexItem grow={false}><EuiBadge color="success">{harmless} Clean</EuiBadge></EuiFlexItem>
            </EuiFlexGroup>
            <a href={permalink} target="_blank">View Report</a>
        </EuiCallOut>
    );
};

export function WazuhToolsTab(props: any) {
  const source = props.hit?._source || {};
  const [res, setRes] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [fields, setFields] = useState<any[]>([]);

  // FIX: Connection Error -> Added headers
  const checkRep = async (val: string, type: string) => {
      setLoading(true); setRes(null);
      try {
          const response = await fetch(`../api/wazuh_critical_monitor/reputation?value=${val}&type=${type}`, {
             headers: {
                 'osd-xsrf': 'wazuhCriticalMonitor', // REQUIRED HEADER
                 'kbn-xsrf': 'wazuhCriticalMonitor'
             }
          });
          const json = await response.json();
          setRes(json.body || {});
      } catch (e) { setRes({ error: 'Connection Error' }); } 
      finally { setLoading(false); }
  };

  const decode = (val: string) => {
      try { setRes({ type: 'decode', text: atob(val) }); } catch(e) { setRes({ type: 'decode', text: 'Invalid Base64' }); }
  };

  useEffect(() => { setFields(extractFields(source)); }, [props.hit]);

  return (
    <div style={{ padding: '10px' }}>
      <EuiTitle size="xs"><h3>Threat Intelligence & Tools</h3></EuiTitle>
      <EuiSpacer size="s" />
      {loading && <EuiLoadingSpinner />}
      {res && !loading && (
          <div style={{ marginBottom: 10 }}>
            {res.type === 'decode' ? <EuiCodeBlock>{res.text}</EuiCodeBlock> : <ReputationResult data={res} />}
            <EuiButton size="s" onClick={() => setRes(null)}>Close</EuiButton>
          </div>
      )}
      <EuiDescriptionList compressed>
        {fields.map((f, i) => (
          <React.Fragment key={i}>
            <EuiDescriptionListTitle>
                <strong>{f.key} </strong>
                <EuiButton size="s" iconType="documentEdit" onClick={() => decode(f.value)}>Decode</EuiButton>
                {f.type === 'ip' && <EuiButton size="s" color="danger" onClick={() => checkRep(f.value, 'ip')}>Check IP</EuiButton>}
                {f.type === 'hash' && <EuiButton size="s" color="danger" onClick={() => checkRep(f.value, 'hash')}>Check Hash</EuiButton>}
            </EuiDescriptionListTitle>
            <EuiDescriptionListDescription>{f.value.substring(0, 60)}...</EuiDescriptionListDescription>
            <EuiSpacer size="xs"/>
          </React.Fragment>
        ))}
      </EuiDescriptionList>
    </div>
  );
}
