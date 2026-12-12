var e={id:`root`,label:`为什么 iPad / 手机 + NUC10 + frp 没能取代 Mac？`,tag:`ROOT CONCLUSION`,metric:`4 层细节壁垒`,group:`root`,mechanism:`宏观架构图上，轻终端（iPad/手机）+ 内网算力节点（NUC10）+ 公网中转（frp/Aliyun）似乎能覆盖所有计算需求；但落地到高频多模态 Agent 工程任务时，延迟、内存墙、环境税与数据局部性会在每一个细节环节叠加放大。`,evidence:`本次 600 页考研数一答案册导入 LearningOS：M5 单核 68s 完成提取+OCR、~100K Token 完成复核；换 NUC10 纯跑批拉长 4–6×，换纯 VLM Agent Token 暴涨 25× 且切图失真。`,failureMode:`任何企图用“薄客户端 + 弱内网主机”硬扛突发重算与本地多模态预处理的方案，最终都会在环境配置、内存换页、公网回传或云端 Token 账单上付出数倍隐性成本。`,children:[{id:`hw`,label:`1. 异构硬件底子（Apple Silicon M5）`,tag:`HARDWARE`,metric:`4S+6E / ANE / 16G`,group:`hw`,mechanism:`MacBook Air (Mac17,3) 的 M5 将超高单核 IPC、独立 Neural Engine 与高带宽统一内存封在同一块 SoC 上，专吃“短突发、高吞吐、跨 CPU/AI 协同”的个人工程任务。`,evidence:`单线程 Swift 二进制 68s 跑完 600 页 CGPDFContentStream + 1,958 张 PNG 编码 + ~250 次 Vision 高精度 OCR；Astro 156 页静态全量构建 708ms。`,failureMode:`Intel NUC10 (i5-10210U, 14nm, 15W) 单核约 M5 1/4、无 NPU，且 7.5 GiB 总内存已有 5.1 GiB 被常驻服务占满，仅剩 2.4 GiB 极易触发 swap/OOM。`,children:[{id:`hw-ipc`,label:`单核超标量 IPC（无需写并发就够快）`,tag:`CPU`,metric:`68s 单核实测`,group:`hw`,mechanism:`很多一次性工程脚本（PDF 流状态机、AST 扫描、增量编译）天然串行或懒得写多线程锁；单核 IPC 越高，写完直接跑的反馈回路就越短。`,evidence:`extract_math1_answer_books.swift 全程未开 TaskGroup，纯单核顶完 1,958 次 CGImage 裁剪与 libpng 压缩，若开 10 核并行可压至 15–20s。`,failureMode:`在 i5-10210U 上单核跑同类 Python/PIL 管线需要 2.5–4 分钟，被迫改写多进程又撞上 2.4 GiB 空闲内存天花板。`},{id:`hw-ane`,label:`ANE 卸载 + 统一内存零拷贝`,tag:`NPU / UMA`,metric:`数十 ms / 图`,group:`hw`,mechanism:`CoreGraphics 解码后的 CGImage 直接在统一内存中交给 Vision 的 VNRecognizeTextRequest(.accurate)，由 ANE 执行推理，零 PCIe 往返拷贝。`,evidence:`~250 张含数学公式与手写体的题目图高精度 OCR 全部隐藏在 68s 总耗时内，CPU 几乎不卡顿，无风扇机身未触发明显降频。`,failureMode:`NUC10 无 NPU：Tesseract CPU LSTM 对公式/手写召回差导致异常题翻倍；PaddleOCR 单进程 >1.2 GiB 直接威胁 2.4 GiB 余量；RapidOCR 4 核跑 250 图也要 2–4 分钟。`},{id:`hw-burst`,label:`无风扇突发甜蜜区（1–2 分钟级作业）`,tag:`THERMAL`,metric:`静默突发`,group:`hw`,mechanism:`个人开发与 Agent 辅助任务 90% 属于 10 秒到 2 分钟的短突发负载（编译、切图、打包、本地检索），恰好落在 M5 Air 撞热墙前的满血窗口。`,evidence:`MultigravityMac 全量 -O -whole-module-optimization Release 编译稳定 ~1m45s；本次 600 页提取 1m08s 结束。`,failureMode:`iPad 受限于 iPadOS 后台挂起与沙箱，无法长期挂载任意原生 CLI 流水线；NUC10 虽有风扇但绝对算力落后两代以上。`}]},{id:`os`,label:`2. 系统原生工具链与“零环境税”`,tag:`OS & SDK`,metric:`0 pip / 0 权重`,group:`os`,mechanism:`macOS 把高质量 PDF 解析、图像编解码、文本识别、剪贴板与桌面自动化做成系统级框架，Agent 用 swiftc -O 即可秒编零外部依赖的原生可执行文件。`,evidence:`仅 import Foundation / CoreGraphics / ImageIO / Vision，零第三方包、零模型下载，3 秒编译即跑，直接产出无损 PNG 与接触审查表。`,failureMode:`Linux 无头主机每做一次跨模态任务就要付“环境税”：PyMuPDF 编译/wheel、ONNXRuntime、中文字体包、OCR 权重下载与版本冲突排查，经常比任务本身更耗时。`,children:[{id:`os-native`,label:`CoreGraphics / Vision 开箱即用`,tag:`FRAMEWORKS`,metric:`系统自带`,group:`os`,mechanism:`CGPDFContentStreamCreateWithStream 直接拦截 PDF 操作符流（Do / cm / q / Q / Tj / TJ），拿到原生像素级 Image XObject 与坐标变换矩阵。`,evidence:`跳过整页高 DPI 栅格化与 OpenCV 找框，原图分辨率 1:1 保留，公式上下标零截断。`,failureMode:`NUC10 实测仅装有 pdfimages / pdftoppm / tesseract / PIL，要复现带跨页文本流坐标的 XObject 提取需现装 PyMuPDF + 重写字体 CMap 兼容逻辑。`},{id:`os-gui`,label:`本地 GUI + 原生编译闭环`,tag:`ECOSYSTEM`,metric:`Xcode / 剪贴板`,group:`os`,mechanism:`写 iOS/macOS 客户端（如 MultigravityMac、LearningOS iOS）、接 iPhone 连续互通相机、本地弹窗预览拼图，这些强绑定桌面图形栈与签名体系的活无法卸载到 Linux。`,evidence:`同一晚在 Mac 上连续完成 MultigravityMac KaTeX 渲染修复、剪贴板粘贴图片、WebSocket 竞态排查与 600 页题库入库。`,failureMode:`iPad 无法独立运行完整 Xcode / 本地 Docker-CLI 调试链 / 任意非沙箱 Swift 二进制，始终只能当控制面而非生产工作站。`}]},{id:`data`,label:`3. 数据局部性（Data Locality）`,tag:`I/O & NET`,metric:`0 额外中转`,group:`data`,mechanism:`计算向数据靠拢。个人知识库 PDF、扫描件、截图、笔记天然沉淀在 iCloud Drive 与本机 NVMe 上，直接在 Mac 消费免除了跨公网/隧道来回倒腾大文件的摩擦。`,evidence:`直接读取 ~/Library/Mobile Documents/com~apple~CloudDocs/ 下 3 本源 PDF，本地切片打包 273 MB 后一步直传 Aliyun :22。`,failureMode:`若由 NUC10 处理：需先从 Mac/iCloud 经 frp 隧道推源 PDF 到家宽内网，处理完再从家宽有限上行（30–50 Mbps）回传阿里云，平白多出 2–4 分钟网络搬运与断流风险。`},{id:`agent`,label:`4. Agent 协同最优边界（本地确定性 × 云端语义）`,tag:`AI WORKFLOW`,metric:`25× Token 压缩`,group:`agent`,mechanism:`Agent 时代最贵的不是本地电费，而是云端 VLM 推理延迟、上下文窗口污染与像素定位幻觉。最佳实践是“确定性代码做 95% 机械提取，VLM 只裁决 5% 语义长尾”。`,evidence:`823 道题中 567 道 2-图题（69%）零 OCR 直通，仅对 64 道异常题生成 11 张拼图交由 Agent 视觉审计，总 Token ~100K vs 纯 Agent 方案 ~2.5M。`,failureMode:`纯多模态 Agent 逐页看 600 页：不仅耗时 35–65 分钟、烧掉 1.5M–3.5M Token，还会因 VLM bbox 1%–3% 坐标漂移切残积分上下限，且分批调用破坏跨页长解答状态机。`,children:[{id:`agent-fastpath`,label:`69% 常规题零 OCR 快速通道`,tag:`FAST PATH`,metric:`567 / 823 题`,group:`agent`,mechanism:`利用 MarginNote/Word 导出答案册的结构先验：标题流 >> 划分题目边界后，恰好包含 2 张 Image XObject 的题目直接判定为 [题干图, 解答图]。`,evidence:`直接省去 1,134 次不必要推理，将计算火力集中在 3+ 图和单图合并卡上。`,failureMode:`纯 Agent 无结构化前置过滤，必须对所有 600 页一视同仁地全量编码为 visual tokens。`},{id:`agent-audit`,label:`11 张接触拼图实现 100% 边界复核`,tag:`VISUAL AUDIT`,metric:`64 → 0 异常`,group:`agent`,mechanism:`将所有 3+ 图和单图题缩略拼成 11 张带编号的 Contact Sheet，让 VLM 在高信噪比视图下一次性完成异常分类与人工级复核。`,evidence:`精准抓出 8 道单图合一卡（水平白带自动裁切）、4 道重复题干、1 道双图题干（jishu:287）、1 道源缺答案（gailv:139）。`,failureMode:`缺少本地拼图预聚合时，VLM 需逐图单独发起数十次工具调用，上下文迅速膨胀并触发 compact 失忆。`}]}]};function t(e,n=new Map,r=new Map){return n.set(e.id,e),(e.children||[]).forEach(i=>{r.set(i.id,e.id),t(i,n,r)}),{map:n,parent:r}}function n(n){let{map:r,parent:i}=t(e),a=new Set([`root`,`hw`,`os`,`data`,`agent`]),o=`root`,s=`all`,c=e=>{let t=new Set([e]),n=i.get(e);for(;n;)t.add(n),n=i.get(n);return t},l=e=>s===`all`||e.group===`root`?!0:s===`hw-os`?e.group===`hw`||e.group===`os`||e.group===`data`:e.group===`agent`||e.group===`data`,u=(e,t,n)=>{if(!l(e))return``;let r=!!(e.children&&e.children.length>0),i=a.has(e.id),s=o===e.id,c=n.has(e.id),d=r&&i?`<ul class="tree-children" role="group">${e.children.map(e=>u(e,t+1,n)).join(``)}</ul>`:``;return`
        <li class="tree-item depth-${t} group-${e.group}" role="treeitem" aria-expanded="${r?String(i):`false`}">
          <div class="tree-row ${s?`is-selected`:``} ${c?`in-path`:``}">
            ${r?`<button type="button" class="tree-toggle" data-toggle="${e.id}" aria-label="${i?`折叠`:`展开`} ${e.label}">${i?`−`:`+`}</button>`:`<span class="tree-leaf-dot" aria-hidden="true"></span>`}
            <button type="button" class="tree-node-btn" data-select="${e.id}">
              <span class="tree-pill group-${e.group}">${e.tag}</span>
              <span class="tree-label">${e.label}</span>
              ${e.metric?`<span class="tree-metric">${e.metric}</span>`:``}
            </button>
          </div>
          ${d}
        </li>
      `},d=()=>{let t=c(o),i=r.get(o)||e;n.innerHTML=`
        <div class="lab-card lab-tree-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">INTERACTIVE CAUSAL TREE · 因果分解树</span>
              <h4>为什么「iPad / 手机 + NUC10 + frp」没能取代 Mac？</h4>
            </div>
            <div class="lab-controls" role="toolbar" aria-label="树状图筛选与展开控制">
              <button type="button" class="lab-chip ${s===`all`?`active`:``}" data-filter="all">完整四维树</button>
              <button type="button" class="lab-chip ${s===`hw-os`?`active`:``}" data-filter="hw-os">硬件 / 系统 / I/O</button>
              <button type="button" class="lab-chip ${s===`agent`?`active`:``}" data-filter="agent">Agent 协同链路</button>
              <button type="button" class="lab-chip subtle" data-action="expand-all">全部展开</button>
              <button type="button" class="lab-chip subtle" data-action="collapse-l1">收起叶子</button>
            </div>
          </div>

          <div class="tree-workspace">
            <div class="tree-canvas">
              <ul class="tree-root" role="tree" aria-label="Mac 工程优势因果树">
                ${u(e,0,t)}
              </ul>
            </div>

            <aside class="tree-inspector" aria-live="polite">
              <div class="inspector-head">
                <span class="tree-pill group-${i.group}">${i.tag}</span>
                ${i.metric?`<span class="inspector-metric">${i.metric}</span>`:``}
              </div>
              <h5>${i.label}</h5>
              <div class="inspector-block">
                <span class="inspector-label">底层机制 / MECHANISM</span>
                <p>${i.mechanism}</p>
              </div>
              <div class="inspector-block evidence">
                <span class="inspector-label">实测证据 / MEASURED DATA</span>
                <p>${i.evidence}</p>
              </div>
              <div class="inspector-block failure">
                <span class="inspector-label">强行替代的失效模式 / FAILURE MODE</span>
                <p>${i.failureMode}</p>
              </div>
            </aside>
          </div>
        </div>
      `,n.querySelectorAll(`[data-toggle]`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation();let n=e.dataset.toggle;a.has(n)?a.delete(n):a.add(n),d()})}),n.querySelectorAll(`[data-select]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.select;o=t,(r.get(t)?.children||[]).length>0&&a.add(t),d()})}),n.querySelectorAll(`[data-filter]`).forEach(t=>{t.addEventListener(`click`,()=>{s=t.dataset.filter,a.add(`root`),[`hw`,`os`,`data`,`agent`].forEach(e=>a.add(e)),l(r.get(o)||e)||(o=`root`),d()})}),n.querySelector(`[data-action="expand-all"]`)?.addEventListener(`click`,()=>{r.forEach((e,t)=>a.add(t)),d()}),n.querySelector(`[data-action="collapse-l1"]`)?.addEventListener(`click`,()=>{a.clear(),a.add(`root`),d()})};d()}var r=[{step:`01`,title:`iCloud 源 PDF 本地读取`,domain:`mac`,domainLabel:`Mac M5 · Data Locality`,io:`3 本 PDF · 600 页`,duration:`< 1 s`,summary:`直接从本地 iCloud Drive 同步目录打开三本数一答案册（线面积分 / 概率统计 / 无穷级数），零网络上传。`,details:[`识别共同文档结构：MarginNote/Word 导出大纲，全部由 >> 矢量文本标题 + 原生 Image XObject 构成（Form XObject = 0）。`,`无需先传到 Linux 服务器，也不经 frp 隧道，NVMe 顺序读取直接喂给 CoreGraphics。`],pitfall:`如果在 NUC10 上做这一步，第一步就要先跨越家宽/frp 把几百 MB 源 PDF 推上去。`},{step:`02`,title:`CGPDFContentStream 跨页状态机`,domain:`mac`,domainLabel:`Mac M5 · 单核 IPC`,io:`600 页 → 823 题 + 1,958 PNG`,duration:`含在 68 s 内`,summary:`用 swiftc -O 编译的原生二进制拦截 PDF 内容流操作符，跨页维护当前 Topic 与 Question 状态，直接提取无损原图。`,details:[`核心回调：拦截 q/Q/cm 维护仿射变换矩阵，拦截 Do 抓取 Image XObject 原始像素与页面坐标，拦截 Tj/TJ 拼接 >> 章节标题。`,`彻底绕开“整页 300 DPI 渲染 → OpenCV 找框”的高开销模糊路径，无损保留公式上下标与手写细节。`],pitfall:`Swift 6 下 CGPDFContentStreamCreateWithStream 非可选参数与匿名元组标签需要严格签名匹配。`},{step:`03`,title:`69% 零 OCR 快路径 + ANE 分流`,domain:`mac`,domainLabel:`Mac M5 · ANE + UMA`,io:`567 题跳过 · ~250 图 OCR`,duration:`总计 68 s`,summary:`结构先验先过滤掉 69% 的标准 2-图题；仅对 3+ 图题与单图题调用 Apple Vision (.accurate) 卸载到 ANE 识别。`,details:[`VNRecognizeTextRequest(.accurate) 通过统一内存零拷贝读取 CGImage，单图推理几十毫秒，不卡主线程。`,`自动筛出 64 道需要人工级确认的边界题（3+ 图拆分点、合并单图卡、疑似重复题干），并合成 11 张带编号的审查拼图。`],pitfall:`若在 NUC10 上用 Tesseract CPU LSTM 跑同等 OCR，公式/手写误报率显著升高，会把 64 道边界题放大到 150+ 道。`},{step:`04`,title:`11 张拼图 VLM 视觉终审`,domain:`agent`,domainLabel:`Cloud VLM Agent`,io:`64 边界题 → 0 异常`,duration:`~2–3 min`,summary:`把本地压缩后的高信息密度拼图交由多模态 Agent 逐题裁决，产出确定性的 overrides 清单。`,details:[`精确识别：8 道单图合一卡（jishu）按水平白带投影自动裁切并二次拼图 8/8 复核；4 道重复题干剔除；1 道双图题干（jishu:287）；1 道源缺答案（gailv:139）。`,`整个视觉审查只消耗约 2–3 万 Token，而纯 Agent 逐页看 600 页需要 1.5M–3.5M Token。`],pitfall:`如果跳过本地拼图直接让 Agent 逐页标 bbox，既烧 25× Token，又会产生 1%–3% 坐标切边漂移。`},{step:`05`,title:`序列化 + SHA-256 直传阿里云`,domain:`mac`,domainLabel:`Mac M5 → Aliyun :22`,io:`273 MB tar.gz + manifest`,duration:`~1 min`,summary:`将最终 311 专题 / 823 题 / 1,958 PNG 打包为确定性归档包，计算 SHA-256 校验和后直传阿里云生产宿主机。`,details:[`每个 PNG 与 manifest 均带 SHA-256 校验，导入前执行 --dry-run 全量验签，确保零字节损坏。`,`避开 ~/.ssh/config 中非标端口覆写，显式指定标准 SSH :22 直连传输。`],pitfall:`上传前先对阿里云宿主机磁盘水位做了检查，保留 8.0 GB 可用余量，导入后立即清理临时解压目录。`},{step:`06`,title:`原子入库 + 全文检索重建与实测`,domain:`aliyun`,domainLabel:`Aliyun Docker · PG15`,io:`doc id=28, 29, 30 上线`,duration:`~1 min`,summary:`先对 Postgres 15（端口 55433）做逻辑元数据备份，再通过管道注入容器运行幂等事务导入与检索重建。`,details:[`绕开阿里云 snap 版 docker cp 对 /srv 目录的 lstat 沙箱限制，直接用 docker exec -u root -i 管道导入。`,`verify_question_search 返回 valid: true / mismatch_ids: [] / pending: 0；HTTPS API 实测 /catalog/、/questions/、/assets/ PNG 头全 200 通过。`],pitfall:`既有 10 本 drill 书目零改动；所有 3 本新书由 LearningOS 动态发现，Web 与 iOS 端免发版直接生效。`}];function i(e){let t=0,n=()=>{let i=r[t];e.innerHTML=`
        <div class="lab-card lab-pipeline-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">END-TO-END PIPELINE · 六阶段执行链路</span>
              <h4>600 页数一答案册 → LearningOS 生产库全链路拆解</h4>
            </div>
            <div class="pipeline-legend">
              <span><i class="dot dot-mac"></i>Mac M5 本地</span>
              <span><i class="dot dot-agent"></i>Cloud VLM</span>
              <span><i class="dot dot-aliyun"></i>Aliyun 生产</span>
            </div>
          </div>

          <div class="pipeline-track" role="tablist" aria-label="管线阶段">
            ${r.map((e,n)=>`
              <button
                type="button"
                role="tab"
                aria-selected="${n===t?`true`:`false`}"
                class="pipe-node domain-${e.domain} ${n===t?`active`:``}"
                data-stage="${n}"
              >
                <div class="pipe-top">
                  <span class="pipe-step">${e.step}</span>
                  <span class="pipe-time">${e.duration}</span>
                </div>
                <strong class="pipe-title">${e.title}</strong>
                <span class="pipe-io">${e.io}</span>
              </button>
            `).join(``)}
          </div>

          <div class="pipeline-inspector domain-${i.domain}" role="tabpanel">
            <div class="pipe-inspector-head">
              <div>
                <span class="pipe-badge domain-${i.domain}">${i.domainLabel}</span>
                <h5>阶段 ${i.step} · ${i.title}</h5>
              </div>
              <div class="pipe-meta-pills">
                <span>数据规模：<strong>${i.io}</strong></span>
                <span>耗时：<strong>${i.duration}</strong></span>
              </div>
            </div>
            <p class="pipe-summary">${i.summary}</p>
            <ul class="pipe-bullets">
              ${i.details.map(e=>`<li>${e}</li>`).join(``)}
            </ul>
            <div class="pipe-pitfall">
              <strong>工程现场注记：</strong>${i.pitfall}
            </div>
          </div>
        </div>
      `,e.querySelectorAll(`[data-stage]`).forEach(e=>{e.addEventListener(`click`,()=>{t=Number(e.dataset.stage||0),n()})})};n()}function a(e){let t=`batch`,n=!1,r=600,i=8,a=()=>t===`batch`?`
          <div class="bench-subbar">
            <span>基准负载：600 页 PDF / 823 题 / 1,958 张 PNG / ~250 次高精度 OCR</span>
            <label class="scale-toggle">
              <input type="checkbox" data-log-toggle ${n?`checked`:``} />
              <span>对数坐标（展开头部细节）</span>
            </label>
          </div>
          <div class="bench-bars">
            ${[{label:`M5 理论满核 (10C 并行)`,val:18,max:3e3,text:`~18 s（推算）`,cls:`bar-blue-soft`},{label:`M5 实测单核 + ANE OCR`,val:68,max:3e3,text:`68 s（实测）`,cls:`bar-blue`},{label:`NUC10 4C (fitz + CPU OCR)`,val:270,max:3e3,text:`~4.5 min（3–6m）`,cls:`bar-yellow`},{label:`纯 VLM Agent (6×并发扇出)`,val:1080,max:3e3,text:`~18 min（12–25m）`,cls:`bar-red-soft`},{label:`纯 VLM Agent (串行逐批)`,val:3e3,max:3e3,text:`~50 min（35–65m）`,cls:`bar-red`}].map(e=>{let t=n?Math.max(8,Math.log10(e.val)/Math.log10(e.max)*100):Math.max(2.5,e.val/e.max*100);return`
                  <div class="bench-row">
                    <div class="bench-label">${e.label}</div>
                    <div class="bench-track">
                      <div class="bench-fill ${e.cls}" style="width:${t.toFixed(1)}%"></div>
                    </div>
                    <div class="bench-val">${e.text}</div>
                  </div>
                `}).join(``)}
          </div>
        `:t===`tokens`?`
          <div class="bench-subbar">
            <span>包含图像 Visual Tokens + 结构化 JSON 输出 + 多轮上下文重放估算</span>
            <label class="scale-toggle">
              <input type="checkbox" data-log-toggle ${n?`checked`:``} />
              <span>对数坐标</span>
            </label>
          </div>
          <div class="bench-bars">
            ${[{label:`M5 脚本 + 11 张拼图审查`,val:100,max:2500,text:`~100K tokens（1× 基线）`,cls:`bar-blue`},{label:`NUC10 + Tesseract 审查（误报多）`,val:155,max:2500,text:`~155K tokens（1.5×）`,cls:`bar-yellow`},{label:`纯 VLM Agent 逐页扫 600 页`,val:2500,max:2500,text:`~2.5M tokens（25×）`,cls:`bar-red`}].map(e=>{let t=n?Math.max(12,Math.log10(e.val)/Math.log10(e.max)*100):Math.max(4,e.val/e.max*100);return`
                  <div class="bench-row">
                    <div class="bench-label">${e.label}</div>
                    <div class="bench-track">
                      <div class="bench-fill ${e.cls}" style="width:${t.toFixed(1)}%"></div>
                    </div>
                    <div class="bench-val">${e.text}</div>
                  </div>
                `}).join(``)}
          </div>
          <p class="bench-note">核心杠杆：Mac 本地通过 <code>CGPDFContentStream</code> 直接过滤掉 69% 的 2-图常规题，把 600 页原始视觉输入压缩成 11 张高密度接触拼图。</p>
        `:t===`ram`?`
          <div class="bench-subbar">
            <span>实机 <code>free -h</code> 采样对比：NUC10 空闲余量仅 2.4 GiB，成为多进程与深度学习 OCR 的硬墙</span>
          </div>
          <div class="ram-grid">
            <div class="ram-box">
              <div class="ram-head">
                <strong>Intel NUC10 (i5-10210U)</strong>
                <span>7.5 GiB Total · 仅剩 2.4 GiB</span>
              </div>
              <div class="ram-stack" aria-label="NUC10 内存占比">
                <div class="ram-seg seg-used" style="width:68%">常驻服务 5.1 GiB</div>
                <div class="ram-seg seg-free" style="width:32%">可用 2.4 GiB</div>
              </div>
              <ul class="ram-limits">
                <li><span class="badge-ok">安全</span> <code>tesseract</code> 4 进程 CPU OCR（~0.6 GiB），但公式手写误报偏高</li>
                <li><span class="badge-warn">紧绷</span> <code>RapidOCR</code> 最多开 2 进程（~1.1 GiB），4 进程逼近 swap 线</li>
                <li><span class="badge-danger">高危</span> <code>PaddleOCR</code> 完整版（单进程 &gt;1.2 GiB），多并发直撞 OOM Killer</li>
              </ul>
            </div>

            <div class="ram-box">
              <div class="ram-head">
                <strong>MacBook Air M5 (Mac17,3)</strong>
                <span>16 GiB 统一内存 + ANE 共享</span>
              </div>
              <div class="ram-stack" aria-label="Mac M5 内存结构">
                <div class="ram-seg seg-mac" style="width:38%">系统 + 常驻</div>
                <div class="ram-seg seg-ane" style="width:12%">Vision ANE 零拷贝</div>
                <div class="ram-seg seg-headroom" style="width:50%">充裕突发余量</div>
              </div>
              <ul class="ram-limits">
                <li><span class="badge-ok">零拷贝</span> <code>CGImage</code> 直接交由 ANE 推理，无 CPU↔GPU/PCIe 内存双份占用</li>
                <li><span class="badge-ok">极低峰值</span> Swift 原生流式处理单页即释放，常驻峰值 &lt; 350 MB</li>
              </ul>
            </div>
          </div>
        `:`
        <div class="bench-subbar">
          <span>3 本源 PDF（位于 iCloud Drive）→ 切题打包（273 MB）→ 阿里云生产宿主机</span>
        </div>
        <div class="net-compare">
          <div class="net-path good">
            <span class="net-tag">MAC M5 路径 · 单跳直传</span>
            <div class="net-hops">
              <span>iCloud 本地 NVMe</span><i>→ 0 s (mmap) →</i><span>Mac M5 切题打包</span><i>→ 直连 SSH :22 (~55 s) →</i><span>Aliyun ECS</span>
            </div>
            <p>数据源就在本机，只需把去重压缩后的 273 MB 成品包单向上传一次。</p>
          </div>
          <div class="net-path warn">
            <span class="net-tag">NUC10 + FRP 路径 · 双跳绕行</span>
            <div class="net-hops">
              <span>Mac / iCloud</span><i>→ 经 frp :10000 推源 PDF →</i><span>家庭内网 NUC10</span><i>→ 家宽上行 30–50 Mbps 回传 273 MB →</i><span>Aliyun ECS</span>
            </div>
            <p>原始 PDF 与成品包都要穿过公网与 frp 中转，多出 2–4 分钟网络时间且受制于家宽上行抖动。</p>
          </div>
        </div>
      `,o=()=>{let e=r/600,t=Math.round(823*e),n=Math.max(4,Math.round(i/100*t)),a=Math.max(1,Math.ceil(n/6)),o=Math.round(68*e),s=Number((a*.22).toFixed(1)),c=Number((o/60+s+1.8*e).toFixed(1)),l=Math.round(45+a*4.8),u=Number((4.5*e).toFixed(1)),d=Number((a*1.45*.22).toFixed(1)),f=Number((3*e).toFixed(1)),p=Number((u+d+f).toFixed(1)),m=Math.round(50+a*1.45*4.8),h=Math.round(50*e),g=Math.round(18*e),_=Math.round(2500*e);return{questions:t,flagged:n,sheets:a,m5BatchSec:o,m5TotalMin:c,m5TokensK:l,nucBatchMin:u,nucTotalMin:p,nucTokensK:m,pureSerialMin:h,pureParallelMin:g,pureTokensK:_,ratio:Math.max(1,Math.round(_/l))}},s=()=>{let c=o(),l=e=>e>=1e3?`${(e/1e3).toFixed(2)}M`:`${e}K`;e.innerHTML=`
        <div class="lab-card lab-bench-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">BENCHMARK &amp; SCALE SIMULATOR · 基准对比与规模推演</span>
              <h4>不同架构的耗时、Token、内存与网络代价对比</h4>
            </div>
            <div class="lab-controls" role="tablist">
              <button type="button" class="lab-chip ${t===`batch`?`active`:``}" data-tab="batch">批处理耗时</button>
              <button type="button" class="lab-chip ${t===`tokens`?`active`:``}" data-tab="tokens">Token 消耗</button>
              <button type="button" class="lab-chip ${t===`ram`?`active`:``}" data-tab="ram">NUC10 内存墙</button>
              <button type="button" class="lab-chip ${t===`net`?`active`:``}" data-tab="net">网络搬运</button>
            </div>
          </div>

          <div class="bench-stage">
            ${a()}
          </div>

          <div class="sim-panel">
            <div class="sim-header">
              <div>
                <span class="lab-kicker">INTERACTIVE WORKLOAD SIMULATOR · 拖动推演不同文档规模</span>
                <h5>如果把题库扩大到 <strong>${r} 页</strong>（约 ${c.questions} 题，边界异常率 ${i}% → ${c.flagged} 题 / ${c.sheets} 张拼图）</h5>
              </div>
              <span class="sim-ratio-badge">Token 节省 ${c.ratio}×</span>
            </div>

            <div class="sim-sliders">
              <label>
                <span>PDF 总页数：<strong>${r} 页</strong></span>
                <input type="range" min="100" max="3000" step="100" value="${r}" data-sim-pages />
              </label>
              <label>
                <span>边界异常题比例：<strong>${i}%</strong></span>
                <input type="range" min="4" max="20" step="2" value="${i}" data-sim-edge />
              </label>
            </div>

            <div class="sim-cards">
              <div class="sim-card sim-mac">
                <span class="sim-card-tag">Mac M5 + AGY（最优混合）</span>
                <div class="sim-metrics">
                  <div><small>本地批处理</small><strong>${c.m5BatchSec>=120?`${(c.m5BatchSec/60).toFixed(1)} min`:`${c.m5BatchSec} s`}</strong></div>
                  <div><small>端到端估算</small><strong>~${c.m5TotalMin} min</strong></div>
                  <div><small>云端 Token</small><strong>~${l(c.m5TokensK)}</strong></div>
                </div>
                <p class="sim-foot">原生无损 XObject；${r>=1800?`建议开启 Swift 并发队列，耗时可再降 3×。`:`单核短突发即可秒级收尾。`}</p>
              </div>

              <div class="sim-card sim-nuc">
                <span class="sim-card-tag">NUC10 + frp + AGY</span>
                <div class="sim-metrics">
                  <div><small>本地批处理</small><strong>~${c.nucBatchMin} min</strong></div>
                  <div><small>端到端估算</small><strong>~${c.nucTotalMin} min</strong></div>
                  <div><small>云端 Token</small><strong>~${l(c.nucTokensK)}</strong></div>
                </div>
                <p class="sim-foot">${r>=1200?`⚠ 大批量渲染+OCR 需严格限流 ≤2 worker，谨防 2.4 GiB 余量触顶。`:`受无 NPU + frp 回传影响，端到端耗时约 M5 的 2–2.5×。`}</p>
              </div>

              <div class="sim-card sim-pure">
                <span class="sim-card-tag">纯 VLM Agent 逐页看图</span>
                <div class="sim-metrics">
                  <div><small>6×并发 / 串行</small><strong>${c.pureParallelMin}m / ${c.pureSerialMin}m</strong></div>
                  <div><small>上下文风险</small><strong>${r>=600?`高（跨页断裂）`:`中（bbox 漂移）`}</strong></div>
                  <div><small>云端 Token</small><strong>~${l(c.pureTokensK)}</strong></div>
                </div>
                <p class="sim-foot">Token 随页数线性暴涨，且像素裁切精度仍低于原生 XObject 提取。</p>
              </div>
            </div>
          </div>
        </div>
      `,e.querySelectorAll(`[data-tab]`).forEach(e=>{e.addEventListener(`click`,()=>{t=e.dataset.tab,s()})}),e.querySelector(`[data-log-toggle]`)?.addEventListener(`change`,e=>{n=e.target.checked,s()}),e.querySelector(`[data-sim-pages]`)?.addEventListener(`input`,e=>{r=Number(e.target.value),s()}),e.querySelector(`[data-sim-edge]`)?.addEventListener(`input`,e=>{i=Number(e.target.value),s()})};s()}function o(e){let t=[{id:28,title:`数一 · 线面积分`,topics:94,questions:215,qCrops:215,aCrops:312},{id:29,title:`数一 · 概率统计`,topics:103,questions:317,qCrops:317,aCrops:455},{id:30,title:`数一 · 无穷级数`,topics:114,questions:291,qCrops:292,aCrops:367}],n=[{id:`multi-ans`,label:`标准多图分步解答`,count:50,color:`#1a73e8`,rule:`split_index = 1（1 张题干 + 2–5 张分步解答）`,samples:`覆盖三本书 50 道长证明/计算题，含 gailv:276（img[1] 带红圈答案 (B) 确认保留为解答）。`},{id:`combined`,label:`单图“题干+手写解答”合一卡`,count:8,color:`#34a853`,rule:`水平白带投影自动切分 + 8/8 二次拼图复核`,samples:`jishu: 134, 172, 189, 230, 233, 250, 253, 263 — 精准切开上方印刷题干与下方手写解答。`},{id:`dup-stem`,label:`重复题干图去重`,count:4,color:`#fbbc04`,rule:`丢弃冗余 img[1]，避免题干重复显示在答案区`,samples:`xianmian:105、gailv:208、gailv:274、gailv:280 — 原 PDF 导出时误贴了两遍题干截图。`},{id:`multi-stem`,label:`双图题干（跨图题面）`,count:1,color:`#a142f4`,rule:`split_index = 2（前 2 张归题干，后 3 张归解答）`,samples:`jishu:287 — 题干本身由两张连续图片组成，视觉审查避免把半截题面误分入答案。`},{id:`no-ans`,label:`源 PDF 确无解答图`,count:1,color:`#ea4335`,rule:`question_assets = [img[0]], answer_assets = []`,samples:`gailv:139 — 人工复核源 PDF 原页确认本身漏印解答，如实标记不捏造资产。`}],r=0,i=n.reduce((e,t)=>e+t.count,0),a=2*Math.PI*56,o=()=>{let s=0,c=n.map((e,t)=>{let n=e.count/i,o=n*a,c=a-o,l=-s*a;s+=n;let u=t===r;return`
            <circle
              cx="74"
              cy="74"
              r="56"
              fill="none"
              stroke="${e.color}"
              stroke-width="${u?22:17}"
              stroke-dasharray="${o.toFixed(2)} ${c.toFixed(2)}"
              stroke-dashoffset="${l.toFixed(2)}"
              class="donut-slice ${u?`active`:``}"
              data-slice="${t}"
            />
          `}).join(``),l=n[r];e.innerHTML=`
        <div class="lab-card lab-audit-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">PRODUCTION TELEMETRY · 真实生产数据与 64 道异常审计</span>
              <h4>823 道题 / 1,958 张无损 PNG 分布与边界裁决统计</h4>
            </div>
          </div>

          <div class="audit-grid">
            <div class="audit-books">
              <h5>三本新书入库资产结构（workspace = drill）</h5>
              ${t.map(e=>{let t=e.qCrops+e.aCrops,n=e.qCrops/t*100,r=100-n;return`
                    <div class="book-row">
                      <div class="book-meta">
                        <strong><span class="doc-id">id=${e.id}</span> ${e.title}</strong>
                        <span>${e.topics} 专题 · ${e.questions} 题 · ${t} PNG</span>
                      </div>
                      <div class="book-bar" title="题干图 ${e.qCrops} / 解答图 ${e.aCrops}">
                        <div class="book-q" style="width:${n.toFixed(1)}%">题干 ${e.qCrops}</div>
                        <div class="book-a" style="width:${r.toFixed(1)}%">解答 ${e.aCrops}</div>
                      </div>
                    </div>
                  `}).join(``)}
              <div class="book-totals">
                <span><strong>311</strong> 专题</span>
                <span><strong>823</strong> 题目</span>
                <span><strong>824</strong> 题干 PNG</span>
                <span><strong>1,134</strong> 解答 PNG</span>
              </div>
            </div>

            <div class="audit-donut-box">
              <h5>64 道边界题视觉审查分类（点击切换）</h5>
              <div class="donut-layout">
                <svg class="donut-svg" viewBox="0 0 148 148" width="148" height="148" role="img" aria-label="64 道异常题分类环形图">
                  <g transform="rotate(-90 74 74)">
                    ${c}
                  </g>
                  <text x="74" y="70" text-anchor="middle" class="donut-num">${l.count}</text>
                  <text x="74" y="88" text-anchor="middle" class="donut-sub">/ 64 题</text>
                </svg>

                <div class="donut-legend">
                  ${n.map((e,t)=>`
                    <button type="button" class="legend-btn ${t===r?`active`:``}" data-slice="${t}">
                      <i style="background:${e.color}"></i>
                      <span>${e.label}</span>
                      <strong>${e.count}</strong>
                    </button>
                  `).join(``)}
                </div>
              </div>

              <div class="audit-detail">
                <div><strong>裁决规则：</strong><code>${l.rule}</code></div>
                <p>${l.samples}</p>
              </div>
            </div>
          </div>
        </div>
      `,e.querySelectorAll(`[data-slice]`).forEach(e=>{e.addEventListener(`click`,()=>{r=Number(e.dataset.slice||0),o()})})};o()}var s={mobile:{id:`mobile`,name:`iPad / iPhone`,subtitle:`移动控制面 & 碎片消费`,spec:`iPadOS / iOS · Multigravity · LearningOS iOS`,role:`随时审批 Agent 任务、刷题、手写批注、拍照喂图与移动阅读。`,strengths:[`通过 Multigravity 远程监控任务进度与一键审批，摆脱工位束缚。`,`Apple Pencil 刷题手写与 Continuity Camera 实时拍纸面公式回传 Mac。`],antiPattern:`试图让 iPad 当主力工程机：iPadOS 进程后台杀毒式冻结、无原生非沙箱 CLI 工具链、无完整 Xcode/Docker 生态，一旦进入底层脚本与编译调试就会全面卡死。`},mac:{id:`mac`,name:`MacBook Air M5`,subtitle:`边缘重算主站 & Agent 前台`,spec:`Apple M5 (4S+6E) · 16 GiB UMA · ANE · NVMe`,role:`突发重算、本地多模态预处理、原生客户端编译与高频 Agent 协作主战场。`,strengths:[`68s 单核吃下 600 页 PDF + ANE 高精度 OCR，把云端 Token 压低 25×。`,`iCloud 数据就近 mmap 读取 + CoreGraphics/Vision 零环境税 + Xcode 闭环。`],antiPattern:`合盖休眠的笔记本不适合跑 7×24 无人值守守护进程或对外暴露公网 webhook，这部分应该交回 NUC10 和阿里云。`},nuc:{id:`nuc`,name:`Intel NUC10`,subtitle:`内网 7×24 守夜人`,spec:`i5-10210U (4C/8T) · 7.5 GiB (剩 2.4 GiB) · Debian 13`,role:`低功耗常驻内网后台服务、定时爬取/同步、内网穿透网关（frpc → 云端 frps 隧道）。`,strengths:[`常年通电不休眠，适合跑轻量 cron、内网设备调试与持久化后台守护。`,`标准 Linux x86_64 环境，便于承载长期驻留容器与低频自动化任务。`],antiPattern:`拿它替代 Mac 跑重型 PDF/OCR 与高频交互开发：无 NPU、仅剩 2.4 GiB 内存极易撞 OOM、经 frp 与家宽上行倒腾大文件平添 2–4 分钟延迟与断流风险。`},aliyun:{id:`aliyun`,name:`Aliyun ECS`,subtitle:`公网生产与中转枢纽`,spec:`Aliyun ECS · Docker Django + PG15 (:55433) · frps`,role:`LearningOS 在线生产托管、公网 HTTPS 入口、数据库持久化与 NUC10 frp 中转站。`,strengths:[`固定公网 IP + 稳定 HTTPS 路由（drill.ehzsy.site），供 Web 与 iOS 端随时访问。`,`承载 PostgreSQL 15 全文检索索引与原子事务入库，做最终单一事实源。`],antiPattern:"在有限磁盘/内存的公网生产机上直接跑大体积 PDF 渲染或重型 OCR，既挤占线上 Web 内存又污染宿主机存储水位（当前 `/` 保持 8.0 GB 安全余量）。"}};function c(e){let t=`mac`,n=()=>{let r=s[t],i=(e,n)=>t===e||t===n;e.innerHTML=`
        <div class="lab-card lab-topo-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">PERSONAL INFRA TOPOLOGY · 四端协同拓扑与职责边界</span>
              <h4>点击节点查看各端不可替代的优势与“越界反模式”</h4>
            </div>
          </div>

          <div class="topo-wrap">
            <svg class="topo-svg" viewBox="0 0 720 300" role="img" aria-label="iPad、Mac M5、NUC10、Aliyun 四端协同拓扑图">
              <!-- Links -->
              <g class="topo-links">
                <line x1="168" y1="78" x2="284" y2="78" class="topo-edge ${i(`mobile`,`mac`)?`active`:``}" />
                <text x="226" y="66" text-anchor="middle" class="edge-label">iCloud / MGY</text>

                <line x1="452" y1="78" x2="556" y2="152" class="topo-edge ${i(`mac`,`aliyun`)?`active`:``}" />
                <text x="526" y="100" text-anchor="middle" class="edge-label">SSH :22 直传</text>

                <path d="M 96 118 Q 108 265 556 190" fill="none" class="topo-edge dashed ${i(`mobile`,`aliyun`)?`active`:``}" />
                <text x="176" y="252" text-anchor="middle" class="edge-label">HTTPS (drill.ehzsy.site)</text>

                <line x1="452" y1="226" x2="556" y2="196" class="topo-edge warn-edge ${i(`nuc`,`aliyun`)?`active`:``}" />
                <text x="518" y="232" text-anchor="middle" class="edge-label">frp 隧道</text>

                <line x1="368" y1="120" x2="368" y2="190" class="topo-edge dashed ${i(`mac`,`nuc`)?`active`:``}" />
                <text x="368" y="160" text-anchor="middle" class="edge-label" dx="46">经 frp SSH</text>
              </g>

              <!-- Nodes -->
              <g class="topo-node-g ${t===`mobile`?`selected`:``}" data-topo="mobile" tabindex="0" role="button" aria-label="选择 iPad / iPhone 节点">
                <rect x="24" y="38" width="144" height="80" rx="14" />
                <text x="96" y="70" text-anchor="middle" class="node-title">iPad / iPhone</text>
                <text x="96" y="92" text-anchor="middle" class="node-sub">移动控制面</text>
              </g>

              <g class="topo-node-g node-mac ${t===`mac`?`selected`:``}" data-topo="mac" tabindex="0" role="button" aria-label="选择 MacBook Air M5 节点">
                <rect x="284" y="36" width="168" height="84" rx="14" />
                <text x="368" y="68" text-anchor="middle" class="node-title">MacBook Air M5</text>
                <text x="368" y="90" text-anchor="middle" class="node-sub">边缘重算主站 · ANE</text>
              </g>

              <g class="topo-node-g node-nuc ${t===`nuc`?`selected`:``}" data-topo="nuc" tabindex="0" role="button" aria-label="选择 Intel NUC10 节点">
                <rect x="284" y="190" width="168" height="82" rx="14" />
                <text x="368" y="222" text-anchor="middle" class="node-title">Intel NUC10</text>
                <text x="368" y="244" text-anchor="middle" class="node-sub">7×24 内网守护 · 2.4G余</text>
              </g>

              <g class="topo-node-g node-aliyun ${t===`aliyun`?`selected`:``}" data-topo="aliyun" tabindex="0" role="button" aria-label="选择 Aliyun ECS 节点">
                <rect x="556" y="132" width="144" height="84" rx="14" />
                <text x="628" y="164" text-anchor="middle" class="node-title">Aliyun ECS</text>
                <text x="628" y="186" text-anchor="middle" class="node-sub">生产库 + frps 中转</text>
              </g>
            </svg>

            <div class="topo-detail">
              <div class="topo-detail-head">
                <div>
                  <strong>${r.name}</strong>
                  <span class="topo-subtitle">${r.subtitle}</span>
                </div>
                <code>${r.spec}</code>
              </div>
              <p class="topo-role"><strong>核心职责：</strong>${r.role}</p>
              <ul class="topo-strengths">
                ${r.strengths.map(e=>`<li>${e}</li>`).join(``)}
              </ul>
              <div class="topo-anti">
                <strong>越界反模式（什么会崩）：</strong>${r.antiPattern}
              </div>
            </div>
          </div>
        </div>
      `,e.querySelectorAll(`[data-topo]`).forEach(e=>{let r=()=>{t=e.dataset.topo,n()};e.addEventListener(`click`,r),e.addEventListener(`keydown`,e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),r())})})};n()}document.querySelectorAll(`[data-lab="decision-tree"]`).forEach(n),document.querySelectorAll(`[data-lab="pipeline-flow"]`).forEach(i),document.querySelectorAll(`[data-lab="benchmark-sim"]`).forEach(a),document.querySelectorAll(`[data-lab="audit-breakdown"]`).forEach(o),document.querySelectorAll(`[data-lab="topology-matrix"]`).forEach(c);