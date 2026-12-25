#!/usr/bin/env python3
"""把開發者交來的邀請連結加進公開名單（android-app-testers/apps.json）。
用法：python3 _src/android-testers/add.py '<邀請連結>'          只看內容、不寫入
     python3 _src/android-testers/add.py '<邀請連結>' --add    看過沒問題再寫入
先親自打開群組和測試連結確認，再加 --add。"""
import base64, json, pathlib, re, sys
F = pathlib.Path(__file__).resolve().parents[2] / 'android-app-testers' / 'apps.json'
KEYS = ['name', 'tag', 'pkg', 'group', 'rewards', 'qty', 'os', 'focus', 'until']


def decode(url):
    h = url.split('#i=', 1)[1].strip()
    a = json.loads(base64.urlsafe_b64decode(h + '=' * (-len(h) % 4)).decode('utf-8'))
    assert a[0] == 1 and len(a) == 10, '版本或欄位數不對'
    o = dict(zip(KEYS, a[1:]))
    assert o['name'] and re.fullmatch(r'[A-Za-z]\w*(\.[A-Za-z]\w*)+', o['pkg'], re.A), '名稱或套件名稱不對'
    assert re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._+-]{0,62}', o['group']), '群組不對'
    return o


if __name__ == '__main__':
    o = decode(sys.argv[1])
    print(json.dumps(o, ensure_ascii=False, indent=1))
    print('群組：https://groups.google.com/g/' + o['group'])
    print('測試：https://play.google.com/apps/testing/' + o['pkg'])
    if '--add' in sys.argv:
        d = json.loads(F.read_text(encoding='utf-8'))
        d['open'] = [x for x in d['open'] if x['pkg'] != o['pkg']] + [o]
        F.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        print('已寫入，目前', len(d['open']), '個')
