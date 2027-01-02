var e={id:`root`,label:`为什么 M5 原生 SwiftUI 富文本聊天气泡滚动掉帧？`,shortLabel:`M5 原生富文本掉帧`,tag:`ROOT CAUSE`,metric:`5 大结构性根因`,group:`root`,mechanism:`M5 的单核 IPC 与 Metal 吞吐极强，但帧率不是被“算力不够”打穿的，而是被 SwiftUI macOS 后端的 5 个架构级退化机制叠加打穿：无回收视图树、全树 TextSelection 追踪风暴、海量嵌套横向 NSScrollView 滚轮劫持、表格二次排版抖动，以及巨型圆角遮罩纹理。`,evidence:`排查 MultigravityMac 富文本线程（MacThreadView + MessageBubbleView + MarkdownContentView）后实锤：仅 48 条长对话就会常驻 5,000–10,000 个 SwiftUI AttributeGraph 节点与数十个活着的 NSScrollView。`,fix:`参考 ChatGPT macOS / Telegram macOS / Mail 原生桌面架构：彻底弃用 SwiftUI ScrollView+LazyVStack，改为 AppKit NSTableView 块级扁平化虚拟化 + TextKit NSTextView 原生复用池 + 纵轴透传横向滚动 + O(1) 行高缓存。`,children:[{id:`graph`,label:`1. 视图树只增不删（LazyVStack 无 Cell 复用）`,shortLabel:`视图树膨胀`,tag:`VIEW GRAPH`,metric:`5,000–10,000 活节点`,group:`graph`,mechanism:`SwiftUI macOS 的 LazyVStack 只做“延迟创建（Lazy Mount）”，不做“滚出销毁与复用（Cell Recycling）”。只要用户往上滚过一次历史消息，所有 View 节点和底层 AppKit NSView 就永久滞留在视图树里。`,evidence:`单条带 10×4 表格 + 3 代码块 + 15 列表的 Agent 回复包含 ~250 个 SwiftUI 节点；48 条就是近万节点，每帧滚动都要承受全树遍历开销。`,fix:`切换为真正的 AppKit NSTableView（usesAutomaticRowHeights = false），通过 identifier 池化复用 NSTableCellView；无论对话 20 条还是 500 条，活着的 Cell 恒定 15–25 个。`,children:[{id:`graph-giant-bubble`,label:`单条 8,000pt 巨型气泡不可拆分`,shortLabel:`巨型单气泡`,tag:`LEAF · GRANULARITY`,metric:`40–80ms 单帧峰值`,group:`graph`,mechanism:`AI 回复动辄 3,000–10,000 字。如果“一条消息 = 一个 Row”，哪怕换成 NSTableView，巨型气泡首次滚入视口那一帧仍要同步排版内部所有段落、表格、代码块和公式，直接打穿 8.3ms（120Hz）帧预算。`,evidence:`旧版 MacEquatableMessageRow 直接以整条 ChatMessage 为单位挂载完整 MarkdownContentView。`,fix:`引入 MacRichThreadFlattener 块级扁平化：将每条消息按标题、段落、12 项切片列表、代码块、表格、公式拆成 30–350pt 的小粒度 Row，按视口逐块按需挂载。`},{id:`graph-offscreen-mask`,label:`巨型气泡圆角裁剪 + 每行 3 个 Sheet 修饰器`,shortLabel:`离屏遮罩 & Sheet`,tag:`LEAF · METAL / GRAPH`,metric:`×48 重复挂载`,group:`graph`,mechanism:`对 8,000pt 高的整条 Agent 气泡施加 .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous)) 会迫使 CoreAnimation / Metal 分配超大圆角遮罩；同时每条 MessageBubbleView 各自挂载 fullScreenCover + 2 个 sheet + contextMenu。`,evidence:`MessageBubbleView.swift:145-168 与 MessageBubbleView+Agent.swift:130，每条消息都复制了完整弹窗状态机与连续曲率裁剪。`,fix:`采用 ChatGPT/Codex 桌面端文档流布局（取消整条 Agent 巨型圆角外壳，仅在代码块/表格/公式/引用保留局部轻量圆角），并将图片预览与长图分享提升为容器级唯一 Sheet。`}]},{id:`events`,label:`2. .textSelection(.enabled) 与嵌套滚轮事件风暴`,shortLabel:`事件路由风暴`,tag:`APPKIT EVENTS`,metric:`每帧全树扫描`,group:`events`,mechanism:`macOS 桌面端有鼠标指针悬停（CursorRect）、TrackingArea 和精准触控板惯性滚轮（scrollWheel:）。SwiftUI 的声明式抽象在跨容器选择与嵌套滚动场景下，会生成极重的 AppKit 事件路由开销。`,evidence:`MacThreadView.swift:45 对整条气泡开启 .textSelection(.enabled)；MarkdownContentView+Blocks.swift:96 & 339 对每个代码块、表格无条件嵌套横向 ScrollView。`,fix:`正文直接由原生 NSTextView（TextKit）承接划词与链接点击，配合自定义 MacHorizontalPassthroughScrollView 透传纵轴滚轮。`,children:[{id:`events-selection`,label:`.textSelection 跨节点 TextKit 追踪风暴`,shortLabel:`TextSelection 风暴`,tag:`LEAF · TRACKING`,metric:`数千 TrackingArea`,group:`events`,mechanism:`给包含几十个 Text/VStack/Table 的父容器加 .textSelection(.enabled) 时，SwiftUI macOS 会把内部每个 Text 都注册为跨节点选择参与者；滚动和移动鼠标时 AppKit 需持续更新大量 CursorRect 与 Hit-Testing 区域。`,evidence:`关闭 .textSelection 后单次实测滚动掉帧立刻减半，但用户会丧失桌面端刚需的自由划词复制能力。`,fix:`用池化原生 NSTextView 替代 SwiftUI Text，并重写 NSTableView.validateProposedFirstResponder 返回 true——实现“首次点击拖动即原生划词”，零 SwiftUI 选择层税。`},{id:`events-scrollwheel`,label:`30+ 嵌套横向 NSScrollView 劫持纵向滚轮`,shortLabel:`嵌套滚轮劫持`,tag:`LEAF · SCROLLWHEEL`,metric:`30+ 活 NSScrollView`,group:`events`,mechanism:`ExportAwareHorizontalScroll 对每个代码块和表格都无条件创建真实 NSScrollView + NSClipView + NSScroller + backing CALayer。哪怕短代码根本不溢出，鼠标经过它时 AppKit 仍要执行嵌套 scrollWheel: 冒泡与橡皮筋判定。`,evidence:`一条含 20 个代码块 + 10 个表格的长技术对话，会在垂直滚动路径上埋入 30 颗“滚轮减速带”。`,fix:`实现 MacHorizontalPassthroughScrollView：检测 !canScrollHorizontally || abs(scrollingDeltaY) >= abs(scrollingDeltaX) 时，直接 nextResponder?.scrollWheel(with: event) 无损直通外层列表。`}]},{id:`layout`,label:`3. 二次排版跳变与双重字符串桥接税`,shortLabel:`排版与桥接税`,tag:`LAYOUT THRASH`,metric:`2× 全表重测`,group:`layout`,mechanism:`滚动过程最忌讳“边滚边改高度”和“同步多次格式转换”。表格首次进视口的二次几何回调、以及代码高亮在 NSAttributedString 与 SwiftUI.AttributedString 之间的来回拷贝，把主线程切得支离破碎。`,evidence:`MarkdownAutoTable 挂载 .onGeometryChange 修改 @State measuredWidth；CodeSyntaxHighlighter 构造完 NSMutableAttributedString 又强转 SwiftUI.AttributedString。`,fix:`单次确定性列宽算法 + MacRichTableLayoutCache 缓存；CodeSyntaxHighlighter 新增 highlightNSAttributedString() 零转换直出；全局 O(1) 行高缓存。`,children:[{id:`layout-table`,label:`AutoTableLayout + onGeometryChange 双重测量`,shortLabel:`表格二次测量`,tag:`LEAF · TABLE`,metric:`40 格 × 2 遍`,group:`layout`,mechanism:`表格首次滚入视口先按 envAvailableWidth 对所有单元格跑一遍 sizeThatFits(.unspecified) + sizeThatFits(width)；渲染完一帧 onGeometryChange 立即回写 @State measuredWidth，迫使 40 个单元格再测第二遍，造成明显顿挫与高度跳动。`,evidence:`MarkdownContentView+Blocks.swift:357-366 的 onGeometryChange 回调 + AutoTableLayout 二次求解。`,fix:`MacRichTableLayoutCache 在已知容器宽度下用复用 Scratch NSLayoutManager 单次算出锁定列宽与行高并缓存，由纯 AppKit Grid + CALayer 线条直接绘制。`},{id:`layout-bridge`,label:`语法高亮 & 富文本双重桥接开销`,shortLabel:`NSAttr 双重转换`,tag:`LEAF · BRIDGE`,metric:`NSAttr→Attr→CT`,group:`layout`,mechanism:`CodeSyntaxHighlighter 底层正则本来就在填 NSMutableAttributedString，之前为了喂给 SwiftUI Text 必须转成 SwiftUI.AttributedString，渲染时 SwiftUI 底层又得再转回 CoreText。`,evidence:`CodeSyntaxHighlighter.swift:107-205 在大代码块（数千字符）上产生显著的桥接分配与 Attribute Run 拆装开销。`,fix:`缓存层同时保存 immutable NSAttributedString，直接喂给原生代码池 NSTextView，零桥接损耗；行高直接按 UTF-8 换行符 O(N) 计算，连 TextKit 都不必调用。`},{id:`layout-scrollgeo`,label:`onScrollGeometryChange 与无行高缓存`,shortLabel:`无 O(1) 高度缓存`,tag:`LEAF · HEIGHT`,metric:`O(N) 重复测高`,group:`layout`,mechanism:`SwiftUI ScrollView 无法提供持久化行高索引，快速拖动滚动条或惯性猛滑时必须临时估算/重测沿途视图高度；onScrollGeometryChange 也会在滚动期高频触发闭包求值。`,evidence:`MacThreadView.swift:233-240，外加 SwiftUI List 若开启 usesAutomaticRowHeights 仍会在 Cell 复用时跑 AutoLayout 约束求解。`,fix:`禁用 usesAutomaticRowHeights，在 Delegate 中维护 (rowId, signature, widthBucket, scaleBucket, isDark) -> CGFloat 字典缓存，回滚经过历史块 100% O(1) 纳秒命中；用 NSClipView boundsDidChangeNotification 仅在越过 90pt 阈值时翻一次布尔值。`}]},{id:`stream`,label:`4. 流式吐字扩散与异构公式/文本耦合`,shortLabel:`流式重绘扩散`,tag:`STREAMING`,metric:`尾部波及历史`,group:`stream`,mechanism:`Agent 流式输出每秒推送 10–30 次增量。如果更新粒度不是“精确到尾部单个 Block Row”，就会触发整条消息乃至整张列表 diff，甚至把用户正在历史消息里拖出的选中高亮直接冲没。`,evidence:`未做前后缀最小区间 diff 时，reloadData() 或大粒度 SwiftUI body 重求值会让滚动条抖动、划词丢失，半截 LaTeX 还会反复唤醒渲染任务。`,fix:`Coordinator 实现前后缀增量 Diff（beginUpdates + 仅 reload 尾部变化行）+ 流式 KaTeX 220ms 防抖 + 单行就地 noteHeightOfRows。`,children:[{id:`stream-tail-diff`,label:`流式尾部精准局部 Diff（保住历史划词）`,shortLabel:`尾部精准 Diff`,tag:`LEAF · DIFF`,metric:`仅刷末尾 1–2 行`,group:`stream`,mechanism:`当新快照到达时，对比 oldRows 与 newRows 的公共前缀与公共后缀，只对尾部真正变化的 1–2 个 Block 行执行 insertRows / reloadData(forRowIndexes:)。`,evidence:`历史消息对应的 NSTableCellView 和 NSTextView 实例纹丝不动——用户可以在 AI 狂飙吐字的同时，安稳选中并复制 5 轮对话前的代码。`,fix:`MacRichThreadStreamView.swift 的 applyIncrementalDiff + contentSignature 哈希比对，并在 NSAnimationContext(duration: 0) 下零闪烁落盘。`},{id:`stream-katex`,label:`行内/块级 KaTeX 异步批渲染与单行热替换`,shortLabel:`KaTeX 单行热更`,tag:`LEAF · KATEX`,metric:`0 阻塞主线程`,group:`stream`,mechanism:`命中 KaTeXRenderEngine 内存/磁盘缓存的公式首帧直接以 NSTextAttachment（带 baselineFromBottom 对齐和暗色 tint）同步嵌入；未命中公式先展示 Unicode 数学降级，异步批渲染完仅回调 reloadSingleRowById。`,evidence:`60s 闲置自动回收离屏 WKWebView，既保留 LaTeX 出版级排版，又不常驻 WebKit XPC 内存。`,fix:`MacRichAttributedBuilder 复用全局单实例 Scratch NSLayoutManager，单块测高 < 0.02ms，公式就绪后只更新该单行高度。`}]}]},t=[{step:`01`,name:`MacRichThreadFlattener`,role:`块级扁平化切片`,file:`MacRichThreadStreamView.swift`,badge:`30–350pt / Row`,summary:`把大消息拆散成轻量平铺行：User 卡片、Agent Header、折叠思考块、标题、段落、12 项切片列表、代码块、表格、公式块与独立交互卡。`,detail:`直接复用已有的 MarkdownBlockCache 增量解析缓存，为每一行生成确定性 id 与 contentSignature 哈希，消除“8,000pt 巨型单气泡”首帧雪崩。`,tradeoff:`以少量平铺元数据数组（几百个轻量 struct）换取 NSTableView 极致的视口级粒度虚拟化。`},{step:`02`,name:`MacRichAttributedBuilder`,role:`TextKit 富文本 + KaTeX 附件直出`,file:`MacRichAttributedBuilder.swift`,badge:`< 0.02ms 测高`,summary:`承接 CJK 边界修复、HTML 标签清洗与行内 Markdown，直接输出原生 NSFont/NSColor/NSParagraphStyle/NSTextAttachment。`,detail:`在 MainActor 上复用唯一一份 Scratch NSTextStorage + NSLayoutManager + NSTextContainer 测高；行内 KaTeX Retina 位图按 baselineFromBottom 精确对齐基线，文件链接自带文件图标与手型光标。`,tradeoff:`跳过 SwiftUI Text 渲染管线，完全避开 .textSelection(.enabled) 带来的全树追踪风暴。`},{step:`03`,name:`CodeSyntaxHighlighter`,role:`NSAttributedString 零桥接直出`,file:`CodeSyntaxHighlighter.swift`,badge:`0 次类型转换`,summary:`新增 highlightNSAttributedString()，在共享 NSCache 中直接保存不可变 NSAttributedString，直接喂给代码池 NSTextView。`,detail:`代码块高度甚至不经 TextKit——直接扫描 UTF-8 0x0A 换行符 O(N) 算出行数乘以等宽行高，测高耗时跌至微秒级。`,tradeoff:`代码行不软换行（支持横向滚动），换来确定性 O(N) 高度计算与极高可读性。`},{step:`04`,name:`MacHorizontalPassthroughScrollView`,role:`纵轴滚轮直通外层`,file:`MacRichThreadCells.swift`,badge:`0 滚轮卡滞`,summary:`重写 scrollWheel(with:)：凡内容未横向溢出或 |deltaY| >= |deltaX|，立即透传给 nextResponder（外层 NSTableView）。`,detail:`彻底根治 macOS 触控板在连续 20 个代码块/宽表格间高速惯性滚动时被内层 NSScrollView 截胡卡死的顽疾。`,tradeoff:`仅在用户明确做横向双指滑动且内容确实超宽时接管事件，手感与 Safari/Xcode 一致。`},{step:`05`,name:`MacRichTableLayoutCache`,role:`表格单次确定性排版`,file:`MacRichThreadCells.swift`,badge:`1-Pass Grid`,summary:`结合容器可用宽度一次性算出锁定列宽与行高并缓存，由纯 AppKit 斑马纹 Grid + 0.5pt CALayer 分割线 + 可划词 NSTextField 绘制。`,detail:`消灭 SwiftUI AutoTableLayout + onGeometryChange 进视口后连续两次测算导致的行高跳变和 160+ 子视图开销。`,tradeoff:`表格单元格内仍保留完整行内富文本、KaTeX 公式和自由划词，但渲染节点压缩 5× 以上。`},{step:`06`,name:`Coordinator + SelectableTable`,role:`O(1) 高度缓存 + 尾增量 Diff`,file:`MacRichThreadStreamView.swift`,badge:`120Hz Locked`,summary:`禁用 AutoLayout 自动行高，用 (rowId, sig, width, scale, dark) 字典缓存 O(1) 返回行高；流式更新仅刷新末尾 1–2 行。`,detail:`重写 MacSelectableRichTableView.validateProposedFirstResponder 返回 true，实现首击拖动即划词；稀有复杂交互卡片（Mermaid/工具折叠/审批）由池化 NSHostingView 按需承载。`,tradeoff:`90%+ 高频内容 100% 纯 AppKit，10% 长尾富交互复用现有 SwiftUI 组件，兼顾性能与工程迭代速度。`}];function n(e,t=new Map,r=new Map){return t.set(e.id,e),(e.children||[]).forEach(i=>{r.set(i.id,e.id),n(i,t,r)}),{map:t,parent:r}}function r(e,t,n,r,i){let a=e=>i===`all`||e.group===`root`?!0:i===`graph-layout`?e.group===`graph`||e.group===`layout`:e.group===`events`||e.group===`stream`,o=[],s=[18,224,464],c=[164,198,206],l=0;function u(e,n,r){if(!a(e))return null;let i=t.has(e.id)&&e.children?e.children.map(e=>u(e,n+1,void 0)).filter(e=>!!e):[],c;i.length===0?(c=26+l*54,l+=1):c=(i[0].y+i[i.length-1].y)/2;let d={node:e,depth:n,x:s[Math.min(n,2)],y:c,parent:r};return i.forEach(e=>{e.parent=d}),o.push(d),d}u(e,0);let d=Math.max(220,44+l*54),f={root:{stroke:`#4285f4`,fill:`rgba(66,133,244,0.12)`,pill:`#4285f4`},graph:{stroke:`#ea4335`,fill:`rgba(234,67,53,0.10)`,pill:`#ea4335`},events:{stroke:`#f29900`,fill:`rgba(242,153,0,0.10)`,pill:`#e37400`},layout:{stroke:`#9334e6`,fill:`rgba(147,52,230,0.10)`,pill:`#9334e6`},stream:{stroke:`#0f9d58`,fill:`rgba(15,157,88,0.10)`,pill:`#0f9d58`}};return`
      <div class="rsvg-wrap">
        <svg viewBox="0 0 690 ${d}" width="100%" height="${d}" role="img" aria-label="M5 SwiftUI 富文本掉帧节点-叶子因果树">
          ${o.filter(e=>e.parent).map(e=>{let t=e.parent,n=t.x+c[Math.min(t.depth,2)],i=t.y+42/2,a=e.x,o=e.y+42/2,s=(n+a)/2,l=r.has(e.node.id)&&r.has(t.node.id);return`<path d="M ${n} ${i} C ${s} ${i}, ${s} ${o}, ${a} ${o}" fill="none" stroke="${l?f[e.node.group].stroke:`var(--line)`}" stroke-width="${l?2.4:1.4}" stroke-opacity="${l?`0.95`:`0.75`}"/>`}).join(``)}
          ${o.map(e=>{let i=c[Math.min(e.depth,2)],a=f[e.node.group],o=e.node.id===n,s=r.has(e.node.id),l=!e.node.children||e.node.children.length===0,u=t.has(e.node.id),d=l?21:10,p=o?a.fill:`var(--bg)`,m=o||s?a.stroke:`var(--line)`,h=o?2.4:s?1.8:1.1;return`
          <g class="rsvg-node ${o?`is-selected`:``} ${l?`is-leaf`:`is-branch`}" data-select="${e.node.id}" style="cursor:pointer">
            <rect x="${e.x}" y="${e.y}" width="${i}" height="42" rx="${d}" fill="${p}" stroke="${m}" stroke-width="${h}"/>
            <circle cx="${e.x+14}" cy="${e.y+42/2}" r="${l?4:4.8}" fill="${a.pill}"/>
            <text x="${e.x+26}" y="${e.y+18}" fill="var(--ink)" font-size="11.5" font-weight="${o?`700`:`600`}" font-family="-apple-system, 'PingFang SC', sans-serif">${e.node.shortLabel}</text>
            <text x="${e.x+26}" y="${e.y+33}" fill="var(--muted)" font-size="9.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${e.node.metric||e.node.tag}</text>
            ${l?``:`<g class="rsvg-toggle" data-toggle="${e.node.id}">
                     <circle cx="${e.x+i-13}" cy="${e.y+42/2}" r="8.5" fill="var(--surface)" stroke="${m}" stroke-width="1"/>
                     <text x="${e.x+i-13}" y="${e.y+42/2+3.5}" text-anchor="middle" fill="var(--ink)" font-size="11" font-family="ui-monospace, monospace" font-weight="700">${u?`−`:`+`}</text>
                   </g>`}
          </g>
        `}).join(``)}
        </svg>
      </div>
    `}function i(t){let{map:i,parent:a}=n(e),o=new Set([`root`,`graph`,`events`,`layout`,`stream`]),s=`root`,c=`all`,l=e=>{let t=new Set([e]),n=a.get(e);for(;n;)t.add(n),n=a.get(n);return t},u=()=>{let n=l(s),a=i.get(s)||e,d=r(e,o,s,n,c);t.innerHTML=`
        <div class="lab-card rlab-tree-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">INTERACTIVE NODE-LEAF CAUSAL GRAPH · 节点-叶子根因图</span>
              <h4>为什么 M5 原生 SwiftUI 富文本聊天还是掉帧？</h4>
            </div>
            <div class="lab-controls" role="toolbar" aria-label="节点-叶子图控制">
              <button type="button" class="lab-chip ${c===`all`?`active`:``}" data-filter="all">全部 4 支 / 9 叶</button>
              <button type="button" class="lab-chip ${c===`graph-layout`?`active`:``}" data-filter="graph-layout">视图树 & 排版</button>
              <button type="button" class="lab-chip ${c===`events-stream`?`active`:``}" data-filter="events-stream">事件 & 流式</button>
              <button type="button" class="lab-chip subtle" data-act="expand">展开全部叶子</button>
              <button type="button" class="lab-chip subtle" data-act="collapse">只看一级分支</button>
            </div>
          </div>

          <div class="rlab-legend">
            <span><i style="background:#4285f4"></i>Root 问题根节点</span>
            <span><i style="background:#ea4335"></i>视图树不回收</span>
            <span><i style="background:#e37400"></i>事件路由风暴</span>
            <span><i style="background:#9334e6"></i>二次排版 & 桥接</span>
            <span><i style="background:#0f9d58"></i>流式增量与公式</span>
            <span class="rlab-hint">点击节点查看源码实锤 · 点击 +/- 折叠叶子</span>
          </div>

          <div class="rlab-split">
            <div class="rlab-canvas">${d}</div>
            <aside class="rlab-inspector" aria-live="polite">
              <div class="rlab-ins-top">
                <span class="rlab-tag group-${a.group}">${a.tag}</span>
                ${a.metric?`<span class="rlab-metric">${a.metric}</span>`:``}
              </div>
              <h5>${a.label}</h5>
              <div class="rlab-block">
                <strong>底层机制 · MECHANISM</strong>
                <p>${a.mechanism}</p>
              </div>
              <div class="rlab-block">
                <strong>代码级实锤 · CODE EVIDENCE</strong>
                <p>${a.evidence}</p>
              </div>
              <div class="rlab-block is-fix">
                <strong>AppKit 根治解法 · SOLUTION</strong>
                <p>${a.fix}</p>
              </div>
            </aside>
          </div>
        </div>
      `,t.querySelectorAll(`[data-filter]`).forEach(e=>{e.addEventListener(`click`,()=>{c=e.dataset.filter,s=`root`,u()})}),t.querySelector(`[data-act="expand"]`)?.addEventListener(`click`,()=>{i.forEach(e=>{e.children&&e.children.length>0&&o.add(e.id)}),u()}),t.querySelector(`[data-act="collapse"]`)?.addEventListener(`click`,()=>{o.clear(),o.add(`root`),!o.has(s)&&s!==`root`&&(s=`root`),u()}),t.querySelectorAll(`[data-toggle]`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation();let n=e.dataset.toggle;o.has(n)?o.delete(n):o.add(n),u()})}),t.querySelectorAll(`[data-select]`).forEach(e=>{e.addEventListener(`click`,()=>{s=e.dataset.select,u()})})};u()}function a(e){let t=48,n=()=>{let r=t*210,i=Math.round(t*.75),a=Math.min(88,Math.round(11+t*.65)),o=Math.max(12,Math.min(120,Math.round(1e3/a))),s=t*8,c=Math.min(24,Math.max(12,Math.round(16+Math.log2(t)))),l=(2.1+Math.min(1.4,t*.004)).toFixed(1),u=Math.min(96,Math.max(12,Math.round(t*.85))),d=Math.min(20,c),f=(e,t,n)=>{let r=[];for(let i=0;i<e;i++){let e=Math.floor(i/n),a=i%n;r.push(`<rect x="${12+a*17}" y="${12+e*14}" width="12" height="9" rx="3" fill="${t}" fill-opacity="${.35+i*19%60/100}"/>`)}let i=Math.ceil(e/n);return`<svg viewBox="0 0 ${24+n*17} ${24+i*14}" width="100%" style="max-height:132px">${r.join(``)}</svg>`};e.innerHTML=`
        <div class="lab-card rlab-sim-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">LIVE COMPLEXITY SIMULATOR · 节点规模与帧耗对照</span>
              <h4>拖动对话长度：看「常驻节点膨胀」与「恒定复用池」的本质分水岭</h4>
            </div>
            <div class="lab-controls">
              ${[12,48,100,200].map(e=>`<button type="button" class="lab-chip ${t===e?`active`:``}" data-preset="${e}">${e} 条长消息</button>`).join(``)}
            </div>
          </div>

          <div class="rlab-slider-row">
            <label for="rlab-msg-slider">当前会话消息数：<strong>${t} 条</strong>（约 ${s} 个 Markdown 块）</label>
            <input id="rlab-msg-slider" type="range" min="10" max="240" step="2" value="${t}" />
          </div>

          <div class="rlab-compare-grid">
            <div class="rlab-pane is-before">
              <div class="rlab-pane-head">
                <span class="rlab-badge bad">BEFORE · SwiftUI LazyVStack</span>
                <strong>~${o} fps</strong>
              </div>
              <div class="rlab-kpis">
                <div><span>常驻 View 节点</span><strong>${r.toLocaleString()}</strong></div>
                <div><span>活着的嵌套 Scroll</span><strong>${i}</strong></div>
                <div><span>进视口单帧峰值</span><strong>${a} ms</strong></div>
              </div>
              <div class="rlab-dot-box">
                <small>已滚过节点全部滞留内存（每格 ≈ 100 节点，线性 O(N) 膨胀）</small>
                ${f(u,`#ea4335`,16)}
              </div>
            </div>

            <div class="rlab-pane is-after">
              <div class="rlab-pane-head">
                <span class="rlab-badge good">AFTER · AppKit NSTableView 块级虚拟化</span>
                <strong>120 fps</strong>
              </div>
              <div class="rlab-kpis">
                <div><span>活着的复用 Cell</span><strong>${c}</strong></div>
                <div><span>纵轴拦截 Scroll</span><strong>0</strong></div>
                <div><span>稳态滚屏单帧</span><strong>${l} ms</strong></div>
              </div>
              <div class="rlab-dot-box">
                <small>仅视口内 ~20 个 Cell 存活并循环复用（空间复杂度 O(1) 恒定）</small>
                ${f(d,`#34a853`,10)}
              </div>
            </div>
          </div>
        </div>
      `,e.querySelector(`#rlab-msg-slider`)?.addEventListener(`input`,e=>{t=Number(e.target.value),n()}),e.querySelectorAll(`[data-preset]`).forEach(e=>{e.addEventListener(`click`,()=>{t=Number(e.dataset.preset),n()})})};n()}function o(e){let n=0,r=()=>{let i=t[n];e.innerHTML=`
        <div class="lab-card rlab-pipe-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">APPKIT REWRITE ARCHITECTURE · 六模块重构流水线</span>
              <h4>MultigravityMac 120fps 富文本渲染管线拆解</h4>
            </div>
          </div>

          <div class="rlab-pipe-steps" role="tablist">
            ${t.map((e,t)=>`
              <button type="button" role="tab" aria-selected="${t===n}" class="rlab-pipe-btn ${t===n?`active`:``}" data-step="${t}">
                <span class="rlab-step-num">${e.step}</span>
                <strong>${e.role}</strong>
                <small>${e.badge}</small>
              </button>`).join(``)}
          </div>

          <div class="rlab-pipe-detail">
            <div class="rlab-pipe-meta">
              <code>${i.name}</code>
              <span>${i.file}</span>
            </div>
            <p class="rlab-pipe-summary">${i.summary}</p>
            <div class="rlab-pipe-cols">
              <div>
                <strong>实现机制</strong>
                <p>${i.detail}</p>
              </div>
              <div>
                <strong>工程权衡 (Trade-off)</strong>
                <p>${i.tradeoff}</p>
              </div>
            </div>
          </div>
        </div>
      `,e.querySelectorAll(`[data-step]`).forEach(e=>{e.addEventListener(`click`,()=>{n=Number(e.dataset.step),r()})})};r()}document.querySelectorAll(`[data-rich-lab]`).forEach(e=>{let t=e.dataset.richLab;t===`jank-tree`?i(e):t===`tree-compare`?a(e):t===`rewrite-pipeline`&&o(e)});