"""織圖換色原型：python3 make_proto.py <輸出.html> [範例圖 …]。只給自己人測試，不放進網站。"""
import sys, os, json, base64
H = os.path.dirname(os.path.abspath(__file__)); U = os.path.dirname(H); sys.path.insert(0, U); sys.dont_write_bytecode = True
from content import T
rd = lambda *p: open(os.path.join(*p), encoding='utf-8').read()
main = rd(U, 'main.js').split('/* ===== 狀態 ===== */')[0]
S = ['data:image/jpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sys.argv[2:]]

js = 'var PL="zh",YP={},TX=%s,SAMPLES=%s;' % (json.dumps({'zh': T['zh']['js']}, ensure_ascii=False).replace('</', '<\\/'), json.dumps(S))
out = rd(H, 'proto.html').replace('/*JS*/', js + '\n' + main + '\n' + rd(U, 'chart.js') + '\n' + rd(H, 'proto.js'))
open(sys.argv[1], 'w', encoding='utf-8').write(out); print(len(out)//1024, 'KB')
