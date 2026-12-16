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
        经經 弹彈 会會 异異 与與 专專 业業 两兩 个個 为為 于於 仅僅 从從 优優 体體 侧側
        关關 册冊 写寫 则則 创創 别別 动動 区區 单單 厂廠 参參 发發
        变變 号號 后後 哔嗶 国國 图圖 圆圓 备備 头頭 夹夾 学學 宁寧
        实實 对對 将將 层層 帮幫 并並 应應 开開 当當 总總 择擇 换換
        据據 数數 无無 旧舊 时時 显顯 暂暫 术術 机機 条條 来來 标標
        栏欄 横橫 欧歐 测測 浏瀏 渐漸 灯燈 猪豬 环環 画畫 础礎 确確
        称稱 竖豎 简簡 线線 结結 绕繞 绘繪 给給 绿綠 编編 胜勝 舍捨
        览覽 计計 认認 记記 词詞 该該 语語 说說 请請 谢謝 贴貼 资資
        载載 输輸 边邊 达達 过過 这這 进進 适適 选選 采採 键鍵 长長
        间間 阅閱 随隨 页頁 顶頂 项項 预預 复複 里裡 余餘 准準 注註
        联聯 馈饋 维維 护護 报報 错錯 误誤 议議 见見 顺順 验驗 录錄 冲衝 历歷 点點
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
        'Song’s Li-Ning 76-hole V2 diagram': 'Song 的李宁 76 孔 V2 穿线图',
        '(independent)': '（第三方）',
        'Best Stringer Worldwide provides an independent diagram. Confirm the hole numbers and tie-offs for your model.': '此图由第三方 Best Stringer Worldwide 提供。请按具体型号核对走线和打结孔。',
        'Li-Ning racket instructions': '李宁球拍使用说明',
        'Li-Ning India stringing guide': '李宁印度穿线指南',
        'The Victor booklet does not list specific models.': '胜利手册未注明适用型号。',
        'Victor Europe downloads': '胜利欧洲下载中心',
        'Victor stringing patterns booklet': '胜利穿线图手册',
        'Best Stringer Worldwide · reference diagram (SVG)': 'Best Stringer Worldwide · 参考图（SVG）',
        'Tie-off holes': '打结孔',
        'We estimate string lengths from the illustrated route. The amount you need may vary with racket size, string elasticity and your stringing machine.': '本站根据图示走线估算线长。所需线长会因球拍尺寸、球线弹性和穿线机而异。',
        'We use 7.5 racket lengths for mains and 6.5 for crosses based on stringing experience. Yonex’s guide does not specify a cutting ratio. Check that both pieces reach your tensioner before cutting.': '根据穿线经验，竖线备 7.5 个拍长，横线备 6.5 个拍长。尤尼克斯指南未指定备线比例。剪线前请确认两段线均能拉到拉线机夹头。',
        'String preparation': '备线长度',
        'String': '球线',
        'Route': '图示线长',
        'Prepare': '备线长度',
        'Rackets': '拍长倍数',
        'Racket length (mm)': '球拍全长（毫米）',
        'How to measure': '如何测量',
        'Measure racket length from the handle butt to the top of the frame. Prepare uses 14 racket lengths in total and divides that length using the pattern’s string split. Use the Prepare column for cut lengths in metres.': '从拍柄底端量到拍框顶端即为一拍长。备线总长为 14 个拍长，按穿线法的比例分配。剪线时请以“备线长度”一栏的米数为准。',
        'Route estimates the string path on a 195 × 250 mm grommet layout. Check that the string reaches your tensioner before cutting.': '图示线长按线孔跨度 195 × 250 毫米估算。剪线前请确认余线能到达拉线机夹头。',
        'Path walkthrough': '分步穿线',
        'Back': '上一步', 'Next': '下一步', 'Play': '播放', 'Reset': '重置',
        'Visible layers': '显示图层', 'Tie-off markers': '打结标记',
        'Hole labels': '线孔编号', 'Direction arrows': '走线箭头',
        'Split colours mark shared holes. Rings mark tie-off holes.': '渐变色表示共用孔，圆环表示打结孔。',
        'References and model fit': '参考资料与适用型号',
        'Check the model and generation before stringing. A matching diagram confirms the route and knots only.': '穿线前请核对型号和代数。图示一致仅表示走线和打结孔位相符。',
        'Verification key': '验证标记说明',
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
        'for publishing stringing guides used in this viewer. Its interactive diagrams are the source for our SZ, ZZ, and Haribito Basic and Professional patterns, and an independent reference for our Li-Ning patterns except 76-hole V2.': '发布穿线指南。本站的 SZ、ZZ 和 Haribito 基础版、专业版均源自其交互图示，除 76 孔 V2 外，李宁穿线法亦参考了该第三方资料。',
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
        'Contact and feedback': '联系与反馈',
        'Viewer maintainer on GitHub': '本站维护者的 GitHub 主页',
        'Report a pattern error or suggest an improvement': '报告穿线图错误或提出改进建议',
        'GitHub issues are public. Please leave out personal information.': 'GitHub 上的反馈公开可见，请勿填写个人信息。',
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
    const languageControl = document.createElement('div');
    languageControl.className = 'language-control';
    const label = document.createElement('label');
    label.htmlFor = picker.id;
    languageControl.append(label, picker);
    (document.querySelector('header') || document.querySelector('main')).prepend(languageControl);
    function apply() {
        locale = preferred();
        document.documentElement.lang = locale;
        picker.options[0].textContent = text('Auto', '跟随浏览器');
        label.textContent = text('Language', '语言');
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
function liningRouteZh(id) {
    const path = {LN_68:'9 → 12，拍头 12 → 10，拍底 10', LN_72:'9 → 12，拍头 11 → 10，拍底 10',
        LN_76_V2:'9 → 12，拍头 16 → 14，拍底 10', LN_76:'9 → 12，拍头 15 → 13，拍底 10', LN_80:'10 → 14，拍头 15 → 13，拍底 12'}[id];
    return `拍底 ${path}。横线从左下 ${id === 'LN_80' ? 8 : 9} 号孔开始。`;
}
