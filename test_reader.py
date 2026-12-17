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
    assert quota['5'][0] == 75 and quota['7'][0] == 10
