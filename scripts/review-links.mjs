import path from 'node:path';

// Validate local Markdown links using the same names in source, REVIEW and ZIP.
// Code examples and absolute web URLs aren't dependencies of the handover.
export function checkGuides(names, read) {
    const anchors = new Map();
    let links = 0, fragments = 0;
    const prose = text => text.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '');
    function headings(file) {
        if (!anchors.has(file)) {
            const set = new Set();
            for (const [, title] of prose(read(file)).matchAll(/^#{1,6}\s+(.+)$/gm)) {
                const base = title.trim().toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-');
                let id = base;
                for (let n = 1; set.has(id); n++) id = base + '-' + n;
                set.add(id);
            }
            anchors.set(file, set);
        }
        return anchors.get(file);
    }
    for (const file of names) {
        const text = prose(read(file)).replace(/`[^`\n]*`/g, '');
        for (const [, ref] of text.matchAll(/\[[^\]\n]*\]\(([^\s)]+)\)/g)) {
            if (/^(?:https?:|mailto:|tel:)/i.test(ref)) continue;
            const [name, id] = decodeURIComponent(ref).split('#');
            const target = name ? path.posix.join(path.posix.dirname(file), name) : file;
            if (target.startsWith('../') || path.posix.isAbsolute(name) || name.includes('\\')) throw Error('Invalid guide target ' + ref);
            if (!target.endsWith('.md')) continue;
            const ids = headings(target);
            if (id && !ids.has(id)) throw Error('Missing heading in ' + file + ' -> ' + ref);
            links++;
            if (id) fragments++;
        }
    }
    return {links, fragments};
}
