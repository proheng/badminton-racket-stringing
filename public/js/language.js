// English is the source language. Only an explicit selection overrides the browser.
const language = (() => {
    const picker = document.createElement('select');
    picker.id = 'language';
    const key = 'racket.language';
    const locales = ['auto', 'en', 'zh-Hans', 'zh-Hant'];
    for (const [i, label] of ['Auto', 'English', '简体中文', '繁體中文'].entries()) {
        picker.add(new Option(label, locales[i]));
    }
    try {
        const saved = localStorage.getItem(key);
        if (locales.includes(saved)) picker.value = saved;
    } catch { /* Storage is optional. */ }

    function preferred() {
        if (picker.value !== 'auto') return picker.value;
        const tag = navigator.languages?.[0] || navigator.language || 'en';
        if (!/^zh(-|$)/i.test(tag)) return 'en';
        return /^zh-(?:Hant|TW|HK|MO)(?:-|$)/i.test(tag) ? 'zh-Hant' : 'zh-Hans';
    }

    let locale = preferred();
    // Character pairs for the Chinese vocabulary used by the viewer.
    const traditional = new Map(`
        与與 专專 业業 两兩 个個 为為 于於 仅僅 从從 优優 体體 侧側
        关關 册冊 写寫 则則 创創 别別 动動 区區 单單 厂廠 参參 发發
        变變 号號 后後 哔嗶 国國 图圖 圆圓 备備 头頭 夹夾 学學 宁寧
        实實 对對 将將 层層 帮幫 并並 应應 开開 当當 总總 择擇 换換
        据據 数數 无無 旧舊 时時 显顯 暂暫 术術 机機 条條 来來 标標
        栏欄 横橫 欧歐 测測 浏瀏 渐漸 灯燈 猪豬 环環 画畫 础礎 确確
        称稱 竖豎 简簡 线線 结結 绕繞 绘繪 给給 绿綠 编編 胜勝 舍捨
        览覽 计計 认認 记記 词詞 该該 语語 说說 请請 谢謝 贴貼 资資
        载載 输輸 边邊 达達 过過 这這 进進 适適 选選 采採 键鍵 长長
        间間 阅閱 随隨 页頁 顶頂 项項 预預 复複 里裡 余餘 准準 注註
        录錄 冲衝 历歷 点點
    `.trim().split(/\s+/).map(pair => [...pair]));
    function text(en, zh) {
        if (locale === 'en' || !zh) return en;
        if (locale === 'zh-Hans') return zh;
        return Array.from(zh, ch => traditional.get(ch) || ch).join('')
            .replaceAll('繪制', '繪製')
            .replaceAll('加載', '載入')
            .replaceAll('厘米', '公分').replaceAll('毫米', '公釐');
    }

    const translations = {
        'Badminton Racket Stringing': '羽毛球拍穿线',
        'Follow each string path through the racket frame.': '逐步查看球线在拍框上的走线方式。',
        'About': '关于',
        'Viewer controls': '穿线图控制',
        'Pattern or model': '搜索穿线法或型号',
        'Matching patterns and models': '匹配的穿线法和型号',
        'Hole count': '孔数',
        'All holes': '全部孔数',
        'Stringing pattern': '穿线法',
        'Matches manufacturer guide': '与厂家指南一致',
        'Matches independent diagram': '与第三方穿线图一致',
        'Pending verification': '待核实',
        'Discrepancy identified': '资料有出入',
        'Check your exact model before stringing. Green covers the illustrated route and knots. Check model compatibility separately. String lengths are estimates.': '穿线前请核对球拍型号。绿灯仅表示走线和打结位置与参考图一致，仍需确认是否适用于该型号。线长为估算值。',
        'Yonex stringing instructions': '尤尼克斯穿线指南',
        'Best Stringer Worldwide · Li-Ning guide': 'Best Stringer Worldwide · 李宁穿线指南',
        '(independent)': '（第三方）',
        'Li-Ning specifies mains first, then crosses. These guides do not confirm the numbered route or tie-offs for a specific model.': '李宁要求先穿竖线，再穿横线。以下指南未列出具体型号的走线孔位和打结孔。',
        'Li-Ning racket instructions': '李宁球拍使用说明',
        'Li-Ning India stringing guide': '李宁印度穿线指南',
        'Head up · A top right · B bottom right · C top left · D bottom left. The booklet does not identify models.': '拍头朝上，A 为右上，B 为右下，C 为左上，D 为左下。手册未注明适用型号。',
        'Victor Europe downloads': '胜利欧洲下载中心',
        'Victor stringing patterns booklet': '胜利穿线图手册',
        'Best Stringer Worldwide · reference diagram (SVG)': 'Best Stringer Worldwide · 参考图（SVG）',
        'Tie-off holes': '打结孔',
        'String preparation': '备线长度',
        'String': '球线',
        'Drawn route': '图示线长',
        'Prepare': '备线长度',
        'Racket lengths': '拍长倍数',
        'Racket length (mm)': '球拍全长（毫米）',
        'How to measure': '如何测量',
        'Measure racket length from the handle butt to the top of the frame. Each portion is rounded to the nearest half racket length, and the total adds those rounded portions. Use the Prepare column for cut lengths in metres.': '从拍柄底端量到拍框顶端即为一拍长。各段以半拍长为单位四舍五入后相加。剪线时请以“备线长度”一栏的米数为准。',
        'The drawn route uses a reference grommet span of 195 × 250 mm. Prepare includes at least 25 cm per free end for tensioning and tying off, rounds up to 5 cm, and uses 9.50–10.00 m in total. Check that the spare string reaches your tensioner before cutting.': '图示线长按线孔跨度 195 × 250 毫米估算。每个自由线头至少预留 25 厘米用于拉线和打结，备线长度向上取整至 5 厘米的倍数，总长为 9.50–10.00 米。剪线前请确认余线能到达拉线机夹头。',
        'Path walkthrough': '分步穿线',
        'Back': '上一步', 'Next': '下一步', 'Play': '播放', 'Reset': '重置',
        'Visible layers': '显示图层', 'Tie-off markers': '打结标记',
        'Hole labels': '线孔编号', 'Direction arrows': '走线箭头',
        'Selected pattern': '所选穿线图', 'Pattern notes': '穿线说明',
        'Short-side progress': '短边进度', 'Long-side progress': '长边进度',
        'Short-side path': '短边走线', 'Long-side path': '长边走线',
        'About · Badminton Racket Stringing': '关于 · 羽毛球拍穿线',
        '← Back to the viewer': '← 返回穿线图',
        'About the viewer': '关于穿线图',
        'Follow the strings across a badminton racket one step at a time. You can pause the diagram, check a hole number or see where a string ties off.': '逐步查看羽毛球拍的穿线过程。可随时暂停，核对线孔编号和打结位置。',
        'Original diagrams and notes': '原始穿线图与说明',
        'Thank you to': '感谢', 'for creating': '创建了',
        ', the original website behind this viewer. Song drew the diagrams to help beginners follow string paths while learning to string a racket.': '，本站以此为基础。Song 绘制这些图是为了帮助初学者理解走线方法。',
        'This viewer adapts Song’s diagrams and notes with multilingual controls, pattern search, step-by-step playback and highlighted tie-off holes.': '本站改编了 Song 的图示和说明，提供中英文界面、穿线法搜索、分步播放和打结孔高亮显示。',
        'for publishing stringing guides used in this viewer. Its interactive diagrams are the source for our SZ, ZZ, and Haribito Basic and Professional patterns, and an independent reference for our Li-Ning patterns.': '发布穿线指南。本站的 SZ、ZZ 和 Haribito 基础版、专业版均源自其交互图示，李宁穿线法亦参考了该第三方资料。',
        'See the original': '查看原版', 'SZ guide and pattern selector': 'SZ 指南与穿线法选择器',
        'or the': '或', 'Li-Ning guide': '李宁指南', '.': '。',
        'Victor patterns': '胜利穿线法',
        'The two-piece diagrams follow the 70, 72, 76, 80 and 88-hole pages of the': '两段式穿线图对应 70、72、76、80 和 88 孔，参考',
        'Victor Europe stringing booklet': '胜利欧洲穿线图手册',
        '. Check the review notes for uncertain labels. The original one-piece diagrams are listed as legacy patterns.': '。存疑的标注请查阅核实说明。原有的一段式穿线图列为旧版。',
        'Yonex patterns': '尤尼克斯穿线法',
        'The 68- and 78-hole diagrams were drawn for this viewer using the': '本站的 68 孔与 78 孔穿线图依据以下资料绘制：',
        'Yonex stringing guide': '尤尼克斯穿线指南',
        '. Check the model code and generation before choosing a pattern.': '。选择穿线法前请核对型号和代数。',
        'Community credits': '社区致谢', 'In the': '在', 'original acknowledgments': '原版致谢中',
        ', Song credits Chuanxianzhu (Stringing Pig) and the people who shared tutorials on the Stringing Techniques Tieba forum, BadmintonCN, Bilibili and Youku.': '，Song 感谢穿线猪以及在穿线技术贴吧、中羽在线、哔哩哔哩和优酷分享教程的朋友。',
    };

    // Capture static labels once, before the viewer builds its dynamic controls.
    const bindings = [];
    const walker = document.createTreeWalker(document, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const node = walker.currentNode;
        const en = node.data.trim();
        const zh = translations[en.replace(/\s+/g, ' ')];
        if (!zh || node.parentElement.closest('script, style, [translate=no]')) continue;
        const original = node.data;
        bindings.push(() => node.data = original.replace(en, text(en, zh)));
    }
    for (const el of document.querySelectorAll('[aria-label],[placeholder]')) {
        for (const attr of ['aria-label', 'placeholder']) {
            const en = el.getAttribute(attr);
            if (en) bindings.push(() => el.setAttribute(attr, text(en, translations[en])));
        }
    }
    (document.querySelector('header') || document.querySelector('main')).prepend(picker);
    function apply() {
        locale = preferred();
        document.documentElement.lang = locale;
        picker.options[0].textContent = text('Auto', '跟随浏览器');
        picker.setAttribute('aria-label', text('Language', '语言'));
        bindings.forEach(update => update());
        window.dispatchEvent(new Event('viewerlanguage'));
    }
    picker.onchange = () => {
        try { localStorage.setItem(key, picker.value); } catch { /* Session only. */ }
        apply();
    };
    window.addEventListener('languagechange', () => { if (picker.value === 'auto') apply(); });
    apply();
    return { text, get chinese() { return locale !== 'en'; } };
})();

const t = language.text;
const chineseBrands = {
    YY: '尤尼克斯', VT: '胜利', LN: '李宁', SZ: 'SZ', ZZ: 'ZZ',
    HBB: 'Haribito 基础版', HBP_V1: 'Haribito 专业版 V1', HBP_V2: 'Haribito 专业版 V2',
};
const chineseLabels = {
    'Left string':'左线', 'Right string':'右线', 'Left and right strings':'左右线',
    'Short side':'短边', 'Long side':'长边', 'Short-side':'短边', 'Long-side':'长边',
    Short:'短边', Long:'长边', Mains:'竖线', Crosses:'横线', Cross:'横线', Total:'合计',
};
function stringLabel(name) { return t(name, chineseLabels[name]); }

const victorCrossNotes = {
    VT_70: '横线从 A5 向下穿至 B6 收结。',
    VT_72: '横线从 B8 开始，穿完两条后在 B9 打起始结，最后在 C6 收结。',
    VT_76: '横线从 D8 开始，穿完两条后在 D9 打起始结，最后在 C5 收结。',
    VT_80: '横线从 B8 开始，在 B5 打起始结，最后在 A6 收结。',
    VT_88: '横线从 D10 开始，穿完三条后在 D13 打起始结，最后在 C6 收结。',
};
const yonexNotes = {
    YY_68: '适用 AX99-P、AX99-T、AX99-G 和 AX99-PL。3AX99 请选 76 孔 V2。|B9 → B12 → A12 → A10 → B10|左侧 B6 打结，从 B9 向上穿至 A6，在右侧 A5 收结。',
    YY_72: '两侧最外竖线之间各有 13 个横线孔。|B9 → B12 → A11 → A10 → B10|右侧 B6 打结，从 B9 向上穿至 A7，跳过 A6，在右侧 A5 收结。',
    YY_76_V1: '两侧各有 11 个横线孔，竖线跳过 A8、A10。|B9 → B12 → A15 → A13 → B10|左侧 B6 打结，从 B9 向上穿至 A8，跳过 A11、A9，在右侧 A5 收结。',
    YY_76_V2: '两侧各有 10 个横线孔，竖线跳过 A7、A9、A11。|B9 → B12 → A16 → A14 → B10|左侧 B6 打结，从 B9 向上穿至 A7，跳过 A12、A10，在右侧 A5 收结。',
    YY_78: '适用 NF-800P、NF-800T 和 NF-800G。NF-800PL 请选 76 孔 V1。竖线跳过 A8、A10。|B9 → B12 → A15 → A13 → B10|左侧 B6 打结，从 B9 向上穿至 A8，跳过 A11、A9，在左侧 A5 收结。',
    YY_80: '适用 Astrox Nextage。竖线跳过 A8、B9、A10。A13、A15、B14 为共用孔。|B10 → B14 → A15 → A13 → B12|左侧 B6 打结，从 B9 向上穿至 A8，跳过 B10、B12、A11、A9，在右侧 A5 收结。',
};
function chineseNotes(id, source) {
    const [family, count] = id.split('_');
    const shared = '渐变色表示共用孔，圆环标出打结孔。';
    if (yonexNotes[id]) {
        const [note, route, cross] = yonexNotes[id].split('|');
        return `A 为拍头，B 为拍底。竖线从拍头中央开始。${note}\n两侧按 ${route} 穿线，在 B8 收结。\n横线在${cross}\n${shared}`;
    }
    if (victorCrossNotes[id]) {
        const route = source.match(/A1 → [A-D0-9 →]+/)?.[0];
        if (!route) return source;
        return `${victorCrossNotes[id]}\n拍头朝上，A 右上、B 右下、C 左上、D 左下。竖线从拍头中央开始，右侧走线为 ${route}，左侧对称。\n动画先显示横线起始结位置，请按上方说明的时机打结。${shared}`;
    }
    if (id === 'LN_68') return '一段式，22 条竖线、21 条横线。A 为拍头，B 为拍底。从拍头中央开始，两侧按 B9 → B12 → A12 → A10 → B10 穿线。右线在 B8 收结。横线从左侧 B9 向上穿至 A6，在右侧 A5 收结。' + shared;
    if (family === 'VT' || family === 'LN') {
        const gap = source.match(/with (\d+) cross-string/)?.[1];
        if (!gap) return source;
        const [a, b] = tieOffs[id].split(' ');
        const extra = id === 'VT_76_V1' ? '部分球拍改用 5 号共用孔。' : '';
        const route = family === 'LN' ? liningRouteZh(id) : '';
        return `${count} 孔，最外侧竖线之间有 ${gap} 个横线孔。${route}\n短边在拍底 ${a.slice(2)} 号孔收结，长边在拍头 ${b.slice(2)} 号孔收结。${extra}${shared}`;
    }
    const [first, other] = count === '68' ? ['右', '左'] : ['左', '右'];
    const notes = {
        SZ: `${first}线穿完一条下部横线后暂停，用${other}线穿上部横线，最后用${first}线完成最下方的横线。`,
        HBB: `先用${first}线穿下部横线并暂停，改用${other}线穿上部横线，再用${first}线完成下部横线。`,
        HBP: id.startsWith('HBP_V1') ? '右线穿至拍头附近后暂停，用左线穿下部横线，再用右线穿最外侧竖线和上部横线。' : '右线穿至拍头附近后暂停，用左线穿下部横线，再用右线穿右侧外竖线。用左线穿另一侧外竖线和上部横线，最后用右线完成最下方的横线。',
        ZZ: `先将中央竖线打结。另一段线从${first}下方起穿，在穿下部横线时绕穿外侧竖线，再完成上部横线。`,
    };
    return notes[family] + '\n来源：Best Stringer Worldwide';
}
function liningRouteZh(id) {
    const path = {LN_68:'9 → 12，拍头 12 → 10，拍底 10', LN_72:'9 → 12，拍头 11 → 10，拍底 10',
        LN_76:'9 → 12，拍头 15 → 13，拍底 10', LN_80:'10 → 14，拍头 15 → 13，拍底 12'}[id];
    return `拍底 ${path}。横线从左下 ${id === 'LN_80' ? 8 : 9} 号孔开始。`;
}
