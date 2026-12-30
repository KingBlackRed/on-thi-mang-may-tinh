"""Build one offline HTML file from the chapter texts. Run with Python 3.10+."""
from pathlib import Path
import argparse, base64, json, re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
OUT = ROOT / 'Mang-may-tinh.html'
BOOK = 'Sách/2026 Computer Networking A Top-Down Approach, 9th Edition.pdf'


def read(name):
    return (HERE / name).read_text(encoding='utf-8-sig')


def collect():
    chapters = json.loads(read('mucluc.json'))
    assert [c['n'] for c in chapters] == list(range(1, 9))
    seen, topics = set(), 0
    for c in chapters:
        n = c['n']
        c['ppt'] = f'Slide/Chapter_{n}_v9.0.pptx'
        segments = re.split(r'^# ', read(f'c{n}.txt').strip(), flags=re.M)
        assert not segments.pop(0).strip()
        c['lessons'] = []
        for j, (row, segment) in enumerate(zip(c.pop('rows'), segments, strict=True), 1):
            sec, p, slides, title, goal = row
            key = f'{n}.{j}'
            topics += 1
            lines = [l.strip() for l in segment.strip().splitlines() if l.strip()]
            body, qs = [], []
            lead = lines.pop(0)
            for line in lines:
                assert line.count('**') % 2 == 0, (key, line)
                if line.startswith('?'):
                    stem, *options, explanation = [s.strip() for s in line[1:].split('|')]
                    assert len(options) == len(set(options)) == 4, (key, line)
                    assert stem.casefold() not in seen, (key, stem)
                    assert all([stem, explanation, *options]) and len(explanation) > 18, key
                    seen.add(stem.casefold())
                    qs.append([stem, options, explanation])
                    continue
                assert not qs, (key, line)
                if line.startswith('|'):
                    cells = [s.strip() for s in line[1:].split('|')]
                    assert len(cells) == 2 and all(cells), (key, line)
                    if not body or body[-1][0] != 'table':
                        body.append(['table', []])
                    body[-1][1].append(cells)
                elif line.startswith('@'):
                    body.append(['flow', line[1:].split('|')])
                elif line.startswith('## '):
                    body.append(['heading', line[3:]])
                elif line[0] in '!^>=':
                    body.append([line[0], line[1:].strip()])
                else:
                    body.append(['p', line])
            assert len(qs) >= 3 and {'!', '>'}.issubset(x[0] for x in body), key
            assert all(len(v) >= 2 for t,v in body if t in ('table','flow')), key
            c['lessons'].append(dict(id=key, n=n, j=j, sec=sec, p=int(p), slides=slides,
                                     title=title, goal=goal, lead=lead, body=body, qs=qs))
        print(f'Chương {n}: {len(segments)} mục, {sum(len(l["qs"]) for l in c["lessons"])} câu')
    print(f'Tổng: {topics} mục, {len(seen)} câu khác nhau')
    assert topics == 89 and len(seen) == 282
    return chapters


def past_papers():
    papers = json.loads(read('imported-exams.json'))
    figures = {}
    assert [p['id'] for p in papers] == list('1234')
    for p in papers:
        keys = [str(i) for i in range(1, 61)]
        if p['id'] == '3':
            keys.insert(58, '58b')
        assert [q['n'] for q in p['questions']] == keys
        lines = read('solutions-' + p['id'] + '.txt').splitlines()
        for q, row in zip(p['questions'], lines, strict=True):
            n, letter, solution, *notes = row.split('|')
            assert n == q['n'] and len(letter) == 1 and letter in 'ABCD-'
            assert len(notes) <= 1 and (letter != '-' or notes)
            assert len(set(q['options'])) == len(q['options']) == 4 and all(q['options'])
            parts = solution.split('~')
            assert len(parts) >= 2 and all(parts)
            q.update(answer=None if letter == '-' else 'ABCD'.index(letter),
                     solution=parts, note=notes[0] if notes else '')
            if (key := q.get('figure')) and key not in figures:
                png = (HERE / 'so-do' / (key + '.png')).read_bytes()
                figures[key] = 'data:image/png;base64,' + base64.b64encode(png).decode('ascii')
        p['graded'] = sum(q['answer'] is not None for q in p['questions'])
        print(p['title'], p['graded'], '/', len(keys))
    return dict(papers=papers, figures=figures)


def build(web=False):
    data = json.dumps({'chapters':collect(), 'book':BOOK, 'localSources':not web, **past_papers()}, ensure_ascii=False, separators=(',', ':'))
    page = read('shell.html').replace('/*STYLE*/', read('style.css') + '\n' + read('past.css'))
    code = '\n'.join(read(name) for name in ('core.js','figures.js','extra.js','views.js','paper.js','quiz.js','past.js','app.js'))
    page = page.replace('/*BUNDLE*/', code).replace('/*CONTENT*/',data.replace('<',r'\u003c'))
    assert page.count('</script>') == 1
    output = ROOT / 'index.html' if web else OUT
    output.write_text(page, encoding='utf-8')
    print(output,output.stat().st_size)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--web', action='store_true', help='Build index.html without links to local textbooks and slides')
    build(web=parser.parse_args().web)
