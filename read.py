import json,time,datetime as dt
from pathlib import Path
home=Path.home()
now=time.time()
today=dt.date.today()
out=[{},{}]
history=[[0]*30 for _ in out]
def stamp(v):
    return dt.datetime.fromisoformat(v.replace('Z','+00:00')).timestamp()
def update(j,k,t,u,r=None):
    if t>out[j].get(k,[0,0])[1] and 0<=u<=100:
        out[j][k]=[round(100-u,1),t,r]
try:
    samples=json.loads((home/'.config/Claude/plan-usage-history.json').read_bytes())['samples']
    for s in reversed(samples):
        if s.get('org')!=samples[-1].get('org'):continue
        for key,k in [('fh','5'),('sd','7')]:
            if isinstance(s['u'].get(key),(int,float)):
                update(0,k,s['t']/1000,s['u'][key])
except (OSError,ValueError,TypeError,KeyError):pass
seen=set()
for j,root in enumerate([home/'.claude/projects',home/'.codex/sessions']):
    for path in root.rglob('*.jsonl'):
        try:
            if path.stat().st_mtime<now-31*86400:continue
            with path.open('rb') as f:
                for line in f:
                    if (b'"assistant"' if not j else b'"token_count"') not in line:continue
                    try:
                        x=json.loads(line)
                        t=stamp(x['timestamp'])
                        day=29-(today-dt.date.fromtimestamp(t)).days
                        if not 0<=day<30:continue
                        if j:
                            p=x['payload']
                            if p.get('type')!='token_count':continue
                            l=p.get('rate_limits') or {}
                            if l.get('limit_id') in (None,'codex'):
                                for w in [l.get('primary'),l.get('secondary')]:
                                    if w and w.get('window_minutes') in (300,10080):
                                        update(j,'5' if w['window_minutes']==300 else '7',t,w['used_percent'],w.get('resets_at'))
                            usage=p['info']['last_token_usage']
                            key=(j,t,usage['total_tokens'])
                            tokens=usage['total_tokens']
                        else:
                            if x.get('type')!='assistant':continue
                            m=x['message']
                            usage=m['usage']
                            key=(j,m['id'])
                            tokens=sum(usage.get(k,0) for k in ['input_tokens','output_tokens','cache_creation_input_tokens','cache_read_input_tokens'])
                        if key not in seen:
                            seen.add(key)
                            history[j][day]+=tokens
                    except (ValueError,KeyError,TypeError,AttributeError):continue
        except OSError:continue
print(json.dumps([out,history]))
