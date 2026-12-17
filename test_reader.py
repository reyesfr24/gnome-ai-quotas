import json
import subprocess
import sys
import tempfile
import time
from pathlib import Path

with tempfile.TemporaryDirectory() as home:
    def read():
        return json.loads(subprocess.check_output(
            [sys.executable, '-I', str(Path(__file__).with_name('read.py'))],
            env={'HOME': home}))

    assert read()[0] == [{}, {}]
    path = Path(home) / '.config/Claude/plan-usage-history.json'
    path.parent.mkdir(parents=True)
    path.write_text(json.dumps({'samples': [
        {'t': int(time.time()*1000), 'u': {'fh': 25, 'sd': 90}}]}))
    quota = read()[0][0]
    assert quota['5'][0] == 25 and quota['7'][0] == 90

    import datetime
    log = Path(home) / '.codex/sessions/sample.jsonl'
    log.parent.mkdir(parents=True)
    log.write_text(json.dumps({
        'timestamp': datetime.datetime.now(datetime.timezone.utc).isoformat(),
        'payload': {'type': 'token_count', 'rate_limits': {
            'primary': {'window_minutes': 300, 'used_percent': 11},
            'secondary': {'window_minutes': 10080, 'used_percent': 13}
        }}
    }))
    codex = read()[0][1]
    assert codex['5'][0] == 11 and codex['7'][0] == 13
