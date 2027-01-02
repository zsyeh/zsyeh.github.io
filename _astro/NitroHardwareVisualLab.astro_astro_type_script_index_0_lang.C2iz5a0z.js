var e={id:`root`,label:`AN515-58（LA-L978P）连续两轮硬件故障总复盘`,shortLabel:`AN515-58 双链路故障`,tag:`SYSTEM ROOT`,metric:`3 条分支 · 9 个实证叶`,group:`root`,mechanism:`前后数月内发生的两起故障在电气上彼此独立：第一起是 DC 母座机械老化叠加初次低温烙铁拆焊导致 ADAPDET 通孔沉铜拉裂，最终通过跨板漆包线恢复；第二起是 CH340 裸铜线飞线直插 USB 口造成副板 U10（SY6288C20AAC）碳化炸毁，并通过公共使能线 EC_USB_EN 拖累主板 JUSB2。`,evidence:`所有结论均对应实拍板图、万用表实测（主板 USB 二极管压降 0.543V/0.573V、副板 VBUS 对地 0Ω 短路）、拆离副板恢复验证，以及 Compal IH50A LA-L978P Rev 1A 与配套副板原理图核对。`,action:`拆离已炸毁副板后主板主体已恢复全部可用性；剩余收尾项仅剩两件：用耐高温胶带分段固定 DC 跨板飞线，以及更换或拆修 455PT9B0L01 副板 U10 区域。`,children:[{id:`dc`,label:`1. DC 充电断续、20 分钟停充与极长跨板飞线`,shortLabel:`DC 链路与跨板飞线`,tag:`LA-L978P P.82/85`,metric:`ADAPDET 断联`,group:`dc`,mechanism:`AN515-58 的 PJP101 母座内置到位检测开关（ADAPDET）。插头完全插到底时将 ADAPDET 拉低至 0V，关断远端 PQB23（2N7002KW），放行 PUB1（BQ24800）的 ACDET 分压（2.4–2.6V）。任何接触不良或孔壁断线都会令主板立刻切回电池供电。`,evidence:`Log 1 拆座空焊盘高清图清晰可见：圆形定位孔下方那颗极小 ADAPDET 通孔蓝油烤焦、顶层铜环脱落，左上方 2R2 电阻下还有一条翘起裸铜箔。`,action:`维修师傅已从 PJP101 独立 ADAPDET 小脚飞漆包线直连远端 PQB22/PQB25 上方过孔恢复通路；需补做耐高温聚酰亚胺胶带分段固定。`,children:[{id:`dc-spring`,label:`原厂 DC 母座内部弹片塌陷（初次诱因）`,shortLabel:`原座弹片塌陷`,tag:`LEAF · MECHANICAL`,metric:`轻碰/旋转/轴压掉电`,group:`dc`,mechanism:`5.5×1.7mm 高功率圆口母座长期插拔后，夹持外圈弹片与底部到位微动弹片同时金属疲劳。哪怕 19.5V 主电极仍在接触，只要检测弹片瞬间弹开，ADAPDET 立刻悬空触发蜂鸣掉电。`,evidence:`Log 1 记录插头已插到底但“轻微旋转”或“继续向里施加轴向压力”均立即掉电，符合微动开关接触边界漂移特征。`,action:`按 AN515-58 / N22C1 专用焊脚规格更换新母座，不能只按 5.5×1.7mm 口径盲买。`},{id:`dc-iron`,label:`10 元低功率烙铁长时间干烤致 ADAPDET 掉盘`,shortLabel:`低温干烤脱胶掉盘`,tag:`LEAF · REWORK`,metric:`PTH 沉铜层撕裂`,group:`dc`,mechanism:`周围 6 个大固定槽直连整片主板 GND 铜皮，低热容烙铁融不化无铅锡却持续把热量灌进 FR-4 基板。热容量最小的 ADAPDET 小通孔最先环氧脱胶，拆座或吸锡清孔时孔壁沉铜被连根拉裂。`,evidence:`高清微距图对照：相邻前外壳地槽银亮完好，唯独 ADAPDET 小孔露出深褐裸板，且 2R2 下方铜皮撕起。`,action:`拆大铜皮连接器必须用大功率焊台 + 大马蹄头 + 63/37 低温锡混焊降熔点，严禁硬撬或久烤。`},{id:`dc-thermal`,label:`FR-4 Z 轴热膨胀撑开孔壁裂纹（20 分钟停充真相）`,shortLabel:`20min 热胀断路`,tag:`LEAF · PHYSICS`,metric:`50–70 vs 17 ppm/°C`,group:`dc`,mechanism:`FR-4 沿板厚 Z 轴热膨胀系数是铜的 3–4 倍。刚焊好冷态下裂纹勉强压紧导通；开机 20 分钟后紧邻 CPU/GPU VRM 升温将孔壁裂纹撑开，ADAPDET 断路停充。补焊旁槽的余热曾短暂令焊锡与应力复位，造成“补焊 GND 好了 40 分钟、第一天正常随后恶化”的假象。`,evidence:`Log 1 测得正负极阻值 73kΩ 无短路、插头不发烫，却固定在开机约 20 分钟后干脆停充，最终彻底复发直到送修飞线。`,action:`热态复现的间歇停充不能只看表面焊锡光泽，需在热机状态实测 ACDET / ADAPDET 电压跳变。`},{id:`dc-jumper`,label:`跨板极长飞线修复与机械磨损隐患`,shortLabel:`跨板飞线机械风险`,tag:`LEAF · RELIABILITY`,metric:`横跨散热背板无固定`,group:`dc`,mechanism:`DC 口位于双风扇中间（就近经 PQB11–14 + R005 喂给 CPU/GPU），而充电控制区紧贴前排 AP21D8M 电池座，中间被 CPU/GPU 散热背板完全隔开。原厂埋在 8–10 层板内层的 ADAPDET 断连后，明线只能横跨整板。`,evidence:`背面整板实拍确认：漆包线精确焊于 DC 座 ADAPDET 独立小脚与 PQB22 上方过孔，但中段裸露压过金属散热背板与 PCV136–138 且无任何胶带固定。`,action:`断电测飞线对地阻值 + 插不带电 DC 头确认开关仍有效；再用耐高温聚酰亚胺胶带分段固定并垫隔金属锐边。`}]},{id:`usb`,label:`2. CH340 裸线飞插烧毁副板 U10 并拖累主板 USB`,shortLabel:`USB 与 U10 烧毁链`,tag:`455PT9B0L01 P.3`,metric:`U10 碳化 · 0Ω 短路`,group:`usb`,mechanism:`将 CH340 的 VCC/GND/D+/D- 裸铜线直接塞入副板 JUSB3（后又插入主板一个 USB 口），触发非线性低阻/硬短路与插拔打火，直接击穿并烧糊副板 U10（SY6288C20AAC），随后疑似通过公共使能信号 EC_USB_EN 拖低主板 UT4。`,evidence:`副板 455PT9B0L01 上紧邻 TAIMAG IH-115-F 的 U10（SOT23-5）已炸裂碳化，副板 VBUS 对地短路；主板两口压降 0.543V / 0.573V，拆离副板后主板坏口立即恢复。`,action:`彻底废弃该 10Ω 故障 CH340 模块；副板需先风枪拆掉 U10、清理碳化层并复测 IN/OUT/EN 对地阻值后再决定换芯片或换整块副板。`,children:[{id:`usb-barewire`,label:`裸铜线直插无绝缘、无时序保障`,shortLabel:`裸线错位与反接`,tag:`LEAF · HUMAN ERROR`,metric:`间距仅 2.0–2.5mm`,group:`usb`,mechanism:`USB-A 母座 VBUS 与 D- 间距仅 2.5mm、外壳即 GND，且正规公头电源弹片比数据脚长约 1mm（先通电地、后通数据）。裸铜线直插极易蹭壳短路、5V 碰 D-、电源反接或时序错乱触发 CMOS 闩锁。`,evidence:`实测涉事 CH340 模块断电 VCC–GND 仅剩 10Ω（正常模块应为数 kΩ 以上），确认外设本身已严重击穿。`,action:`严禁裸线塞电脑母座；自制外设必须焊正规 USB-A 公头并在独立 5V 充电头 + 电流表上先试电。`},{id:`usb-nonlinear`,label:`为什么断电 10Ω 不是 0.5A 安全负载（半导体非线性）`,shortLabel:`半导体非线性热失控`,tag:`LEAF · SEMICONDUCTOR`,metric:`0.3V 测阻 ≠ 5V 工况`,group:`usb`,mechanism:`万用表电阻挡测试电压仅 0.2–0.6V，低于硅 PN 结导通门槛（~0.6–0.7V）。5V 上电后受损 PN 结/寄生二极管深度导通，动态阻抗骤降至 <1Ω，配合半导体 NTC 负温度系数与 CMOS 闩锁，毫秒级正反馈崩塌成硬短路。`,evidence:`按纯电阻算 5V/10Ω 仅 0.5A（远低于 USB 3.0 的 0.9A 与 SY6288C 的 2A 额定），但实际直接把保护芯片烧到碳化。`,action:`不能用断电欧姆表读数直接套欧姆定律估算半导体负载电流；异常低阻（<1kΩ）外设一律按短路件处理。`},{id:`usb-sy6288`,label:`SY6288C20AAC 为什么带保护仍被烧糊碳化`,shortLabel:`SY6288C 功率与耐压击穿`,tag:`LEAF · IC FAILURE`,metric:`12.4W 瞬耗 · 6V 耐压`,group:`usb`,mechanism:`SY6288C20AAC 限流典型 3.0A、短路折返电流仍高达 2.8A，在输出拉低至 <1V 时芯片承担 4–5V 压降，瞬时耗散 11–14W，远超 SOT23-5 封装持续上限（0.4–1W，θJA≈250°C/W）；且引脚绝对最大耐压仅 6V，裸线打火叠加飞线感性反峰极易电击穿 MOS，随后上游 5–10A+ 的 +5VALW 轨直接把失效硅片烧成炭。`,evidence:`U10 实物照片显示 SOT23-5 封装完全碳化炸裂，黑烟波及旁边 U11 与 TAIMAG IH-115-F 边缘。`,action:`高边开关的热保护（150°C 关断/130°C 自动重试）防的是常规过载，防不住 6V+ 感性尖峰与高频打火电击穿。`},{id:`usb-ec-en`,label:`副板 U10 拖低公共 EC_USB_EN 导致主板 JUSB2 假死`,shortLabel:`EC_USB_EN 联锁拉低`,tag:`LEAF · SHARED BUS`,metric:`拆副板瞬间恢复`,group:`usb`,mechanism:`LA-L978P 主板两个 USB 中，JUSB1 由 US1 独立充电芯片供电，JUSB2 由 UT4（SY6288C20AAC）供电；UT4 与副板 U10 共用同一根 EC_USB_EN 使能线（Pin 4）。U10 碳化击穿将 EN 脚拉低（或引发保护锁存），导致主板 JUSB2 连带失去 5V，而 JUSB1 依旧正常。`,evidence:`断电测主板双口 VBUS 二极管压降 0.543V / 0.573V 均无短路；完整断开副板 JIO1/JIO2 排线重启后，主板失效 USB 口直接恢复正常，证实未伤及 UT4 及 UT11/UT12（GL9901VE）。`,action:`遇多口联动故障先测对地压降，再物理断开可疑副板隔离验证，切忌未测电压就盲换主板 UT11/UT12 或 UT4。`}]},{id:`bios`,label:`3. 拆电检修引发 BIOS 复位与 Intel VMD 启动蓝屏`,shortLabel:`BIOS 与 VMD 复位`,tag:`FIRMWARE · BIOS`,metric:`0x7B · Ctrl + S`,group:`bios`,mechanism:`拆机彻底断电池并长按放电后，CMOS 配置被重置，Intel VMD（Volume Management Device）控制器开关恢复默认状态，与原 Windows 安装时绑定的 NVMe/VMD 驱动栈失配。`,evidence:`开机实拍报错 INACCESSIBLE_BOOT_DEVICE (0x7B)；说明主板已完成 POST 自检并拉起 Windows 内核，硬件主干正常。`,action:`开机连按 F2 进入 BIOS → 切到 Main（主菜单）页 → 按隐藏组合键 Ctrl + S 调出 VMD Controller 开关并恢复原状态，F10 保存即可。`,children:[{id:`bios-vmd-key`,label:`Nitro 5 隐藏 VMD 开关位置与蓝屏边界判定`,shortLabel:`Main 页 Ctrl + S`,tag:`LEAF · RECOVERY`,metric:`非 Advanced 页`,group:`bios`,mechanism:`宏碁 Nitro 5（AN515-58）的 VMD Controller 隐藏在 Main 主菜单页而非 Advanced 页，必须按下 Ctrl + S 才会显现。能否进入 0x7B 蓝屏画面本身也是重要的硬件分界证据——证明 CPU、内存、主供电与显示链路均已过检。`,evidence:`Log 1 与后续检修均通过恢复 VMD 状态直接恢复进系统，零数据丢失。`,action:`记住两个要点：1) 入口在 Main 页 Ctrl + S；2) 装系统时若开着 VMD，排障期间切勿随意关闭后直接引导原系统盘。`}]}]};function t(e,n=new Map,r=new Map){return n.set(e.id,e),(e.children||[]).forEach(i=>{r.set(i.id,e.id),t(i,n,r)}),{map:n,parent:r}}function n(e,t,n,r,i){let a=e=>i===`all`||e.group===`root`||e.group===i,o=[],s=[12,206,432],c=[168,194,242],l=0;function u(e,n,r){if(!a(e))return null;let i=t.has(e.id)&&e.children?e.children.map(e=>u(e,n+1,void 0)).filter(e=>!!e):[],c;i.length===0?(c=22+l*52,l+=1):c=(i[0].y+i[i.length-1].y)/2;let d={node:e,depth:n,x:s[Math.min(n,2)],y:c,parent:r};return i.forEach(e=>{e.parent=d}),o.push(d),d}u(e,0);let d=Math.max(220,40+l*52),f={root:{stroke:`#4285f4`,fill:`rgba(66,133,244,0.12)`,pill:`#4285f4`},dc:{stroke:`#e37400`,fill:`rgba(242,153,0,0.11)`,pill:`#e37400`},usb:{stroke:`#d93025`,fill:`rgba(234,67,53,0.11)`,pill:`#d93025`},bios:{stroke:`#188038`,fill:`rgba(24,128,56,0.11)`,pill:`#188038`}};return`
      <div class="nsvg-wrap">
        <svg viewBox="0 0 686 ${d}" width="100%" style="height:auto;display:block" role="img" aria-label="AN515-58 故障因果节点-叶子树">
          ${o.filter(e=>e.parent).map(e=>{let t=e.parent,n=t.x+c[Math.min(t.depth,2)],i=t.y+42/2,a=e.x,o=e.y+42/2,s=(n+a)/2,l=r.has(e.node.id)&&r.has(t.node.id);return`<path d="M ${n} ${i} C ${s} ${i}, ${s} ${o}, ${a} ${o}" fill="none" stroke="${l?f[e.node.group].stroke:`var(--line)`}" stroke-width="${l?2.4:1.3}" stroke-opacity="${l?`0.95`:`0.72`}"/>`}).join(``)}
          ${o.map(e=>{let i=c[Math.min(e.depth,2)],a=f[e.node.group],o=e.node.id===n,s=r.has(e.node.id),l=!e.node.children||e.node.children.length===0,u=t.has(e.node.id),d=l?21:10,p=o?a.fill:`var(--bg)`,m=o||s?a.stroke:`var(--line)`,h=o?2.4:s?1.8:1.1;return`
          <g class="nsvg-node ${o?`is-selected`:``}" data-select="${e.node.id}" style="cursor:pointer">
            <rect x="${e.x}" y="${e.y}" width="${i}" height="42" rx="${d}" fill="${p}" stroke="${m}" stroke-width="${h}"/>
            <circle cx="${e.x+14}" cy="${e.y+42/2}" r="${l?3.8:4.6}" fill="${a.pill}"/>
            <text x="${e.x+25}" y="${e.y+18}" fill="var(--ink)" font-size="11.5" font-weight="${o?`700`:`600`}" font-family="'Noto Sans SC', -apple-system, sans-serif">${e.node.shortLabel}</text>
            <text x="${e.x+25}" y="${e.y+33}" fill="var(--muted)" font-size="9.5" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${e.node.metric||e.node.tag}</text>
            ${l?``:`<g class="nsvg-toggle" data-toggle="${e.node.id}">
                     <circle cx="${e.x+i-13}" cy="${e.y+42/2}" r="8.5" fill="var(--surface)" stroke="${m}" stroke-width="1"/>
                     <text x="${e.x+i-13}" y="${e.y+42/2+3.5}" text-anchor="middle" fill="var(--ink)" font-size="11" font-family="ui-monospace, monospace" font-weight="700">${u?`−`:`+`}</text>
                   </g>`}
          </g>
        `}).join(``)}
        </svg>
      </div>
    `}function r(r){let{map:i,parent:a}=t(e),o=new Set([`root`,`dc`,`usb`,`bios`]),s=`root`,c=`all`,l=e=>{let t=new Set([e]),n=a.get(e);for(;n;)t.add(n),n=a.get(n);return t},u=()=>{let t=l(s),a=i.get(s)||e,d=n(e,o,s,t,c);r.innerHTML=`
        <div class="lab-card nlab-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">INTERACTIVE FAULT TREE · 节点-叶子故障树状图</span>
              <h4>AN515-58 两轮硬件故障因果拆解（DC 跨板飞线 × 副板 U10 烧毁 × VMD）</h4>
            </div>
            <div class="lab-controls" role="toolbar" aria-label="故障树筛选">
              <button type="button" class="lab-chip ${c===`all`?`active`:``}" data-filter="all">全部 3 支 / 9 叶</button>
              <button type="button" class="lab-chip ${c===`dc`?`active`:``}" data-filter="dc">DC & ADAPDET</button>
              <button type="button" class="lab-chip ${c===`usb`?`active`:``}" data-filter="usb">USB & U10 烧毁</button>
              <button type="button" class="lab-chip ${c===`bios`?`active`:``}" data-filter="bios">BIOS VMD</button>
              <button type="button" class="lab-chip subtle" data-act="expand">展开全部</button>
              <button type="button" class="lab-chip subtle" data-act="collapse">收起叶子</button>
            </div>
          </div>

          <div class="rlab-legend">
            <span><i style="background:#4285f4"></i>Root 整机总览</span>
            <span><i style="background:#e37400"></i>DC 输入与 ADAPDET 链路</span>
            <span><i style="background:#d93025"></i>CH340 与副板 U10 烧毁链</span>
            <span><i style="background:#188038"></i>BIOS VMD 复位</span>
            <span class="rlab-hint">点击节点查看板级机理与实测证据 · 点击 +/- 折叠子树</span>
          </div>

          <div class="nlab-tree-stack">
            <div class="rlab-canvas">${d}</div>
            <aside class="rlab-inspector nlab-tree-inspector" aria-live="polite">
              <div class="rlab-ins-top">
                <span class="nlab-tag group-${a.group}">${a.tag}</span>
                ${a.metric?`<span class="rlab-metric">${a.metric}</span>`:``}
              </div>
              <h5>${a.label}</h5>
              <div class="nlab-ins-cols">
                <div class="rlab-block">
                  <strong>电路机理 · MECHANISM</strong>
                  <p>${a.mechanism}</p>
                </div>
                <div class="rlab-block">
                  <strong>实拍与实测证据 · BENCH EVIDENCE</strong>
                  <p>${a.evidence}</p>
                </div>
                <div class="rlab-block is-fix">
                  <strong>处理与工程规范 · ACTION</strong>
                  <p>${a.action}</p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      `,r.querySelectorAll(`[data-filter]`).forEach(e=>{e.addEventListener(`click`,()=>{c=e.dataset.filter,s=c===`all`?`root`:c,o.add(`root`),c!==`all`&&o.add(c),u()})}),r.querySelector(`[data-act="expand"]`)?.addEventListener(`click`,()=>{i.forEach(e=>{e.children&&e.children.length>0&&o.add(e.id)}),u()}),r.querySelector(`[data-act="collapse"]`)?.addEventListener(`click`,()=>{o.clear(),o.add(`root`),s=`root`,u()}),r.querySelectorAll(`[data-toggle]`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation();let n=e.dataset.toggle;o.has(n)?o.delete(n):o.add(n),u()})}),r.querySelectorAll(`[data-select]`).forEach(e=>{e.addEventListener(`click`,()=>{s=e.dataset.select,u()})})};u()}var i={pjp101:{name:`PJP101 · DC 电源输入母座`,spec:`5.5×1.7mm 贴板焊脚式 · 内置常开机械检测触点`,loc:`主板后置凸起区（双风扇中间）· LA-L978P P.82`,desc:`中心针与两侧槽走 19.5V / 180–230W 主电流；靠近 M2.5x5 螺丝孔侧的孤立极小椭圆焊盘为 ADAPDET 机械检测脚，完全插到底时与外壳 GND 闭合。`,bench:`初次拆焊时该 ADAPDET 小通孔掉盘并撕裂孔壁沉铜，后由维修员从此脚直接飞长线至 PQB22 上方过孔。`},pqb11:{name:`PQB11–PQB14 & R005 · 输入保护与检流级`,spec:`背靠背大电流隔离 MOSFET 群 + 5mΩ（R005）检流电阻`,loc:`紧贴 DC 母座背面（距主接口 < 15mm）`,desc:`接收 PUB1（BQ24800）的 ACDRV 栅极驱动信号（通常 ~25V，高于 19V 源极约 6V），导通后直接将适配器 19.5V 接入公共点 B+ / +19VB。`,bench:`紧挨 CPU/GPU 核心 VRM 布置，使整机 80% 以上功耗的大电流铜皮路径最短、压降最低。`},pqb23:{name:`PQB23 · ADAPDET 检测反相开关管`,spec:`2N7002KW（SOT-323 小信号 N-MOSFET）`,loc:`远端电池充电区（PQB22 / PQB25 附近）· LA-L978P P.85`,desc:`栅极受 ADAPDET 控制。插头未插紧或断线时 ADAPDET 为高 → PQB23 导通 → 把 BQ24800 的 ACDET 引脚拉低到地；插紧时 ADAPDET=0V → PQB23 截止，放行 ACDET。`,bench:`跨板极长漆包线的远端落点正位于 PQB22 / PQB25 上方走线过孔，对应将 DC 座检测信号送回此级。`},pub1:{name:`PUB1 · TI BQ24800 充电与混合功率控制器`,spec:`SMBus 同步降压充电管理 IC · 支持 Hybrid Power Boost`,loc:`主板远端靠近电池排线座（AP21D8M 侧）· LA-L978P P.85`,desc:`需同时满足 VCC 供电正常、REGN（~6V）正常且 ACDET 分压在有效窗口（约 2.4–2.6V），才会输出 ACOK 给 EC 并抬升 ACDRV 开启输入隔离 MOS，同时经 PLB11/PQB2/PQB15 给电池充放电。`,bench:`ACDET 一旦被 PQB23 拉低，即便 19.5V 已抵达母座，芯片也会立刻切断输入隔离管并通知 EC 触发蜂鸣掉电。`},vrm:{name:`CPU + GPU 多相 VRM 核心供电区`,spec:`公共点 +19VB（B+）直供 · 十余相 DrMOS 与贴片电感`,loc:`主板正中核心区（双散热器金属背板下方）`,desc:`占整机最大面积与发热量，物理上将主板分割为后置 DC 输入端与前置电池充电端，同时是导致 20 分钟后周边 PCB 温升热膨胀的主要热源。`,bench:`维修后的跨板漆包线直接裸露压过这一区域的金属背板与 PCV136–138，必须做耐高温胶带分段绝缘固定。`},us1:{name:`US1 · 主板 JUSB1 独立充电与供电管理芯片`,spec:`SLGC55544 / CW3046（视装配版本）`,loc:`主板左侧 USB 区 · LA-L978P P.71`,desc:`负责主板其中一个 USB 口（JUSB1，支持关机充电/大电流协议）的 5V 输出，拥有独立使能逻辑，不与副板 U10 共用 EC_USB_EN。`,bench:`副板 U10 炸毁期间该口始终正常；实测 VBUS 对地二极管压降 0.573V（或 0.543V 另一口），均无对地短路。`},ut4:{name:`UT4 · 主板 JUSB2 5V 限流保护开关`,spec:`Silergy SY6288C20AAC（SOT23-5，2A 额定 / 3.0A 限流）`,loc:`主板左侧 USB 区 · LA-L978P P.72`,desc:`Pin 5 接系统 5V，Pin 1 输出至 JUSB2 VBUS，Pin 4（EN）与副板 U10 共用 EC_USB_EN 信号。正常开启时 IN≈5V、EN≈3.3V、OUT≈5V。`,bench:`副板未拔时该口失效；拆离副板重新上电后恢复正常，证实 UT4 本身未永久损坏。`},u10:{name:`U10 · 副板 JUSB3 5V 限流开关（本次烧毁核心）`,spec:`Silergy SY6288C20AAC（SOT23-5 · 6V 绝对耐压 · θJA 250°C/W）`,loc:`IO 副板 455PT9B0L01（参考 LS-L971P P.3）· 紧邻 TAIMAG IH-115-F 与 U11`,desc:`Pin 5 接 +5VALW2，Pin 1 输出至副板 JUSB3，Pin 2 GND，Pin 3 OC 悬空，Pin 4 EN 接 EC_USB_EN。`,bench:`CH340 裸线直插 JUSB3 后封装完全炸裂碳化，副板 VBUS 对地测得 ~0Ω 短路，成为拖垮主板 JUSB2 的罪魁祸首。`},ec_en:{name:`EC_USB_EN · 主板 UT4 与副板 U10 公共使能线`,spec:`3.3V 高有效使能控制线（经 JIO1 连接至副板）`,loc:`由 EC 输出，并联送达主板 UT4 Pin 4 与副板 U10 Pin 4`,desc:`两颗 USB 限流开关并联挂在同一使能网络上，互不串联供电但控制电平联动。任一颗芯片内部击穿将 EN 脚拉低至接近 GND，另一颗就会同步关闭输出。`,bench:`拆离副板 JIO1 / JIO2 后主板失效口立刻恢复，是最直接的联锁佐证（亦不排除断电后清除锁存）。`},ut11:{name:`UT11 / UT12 · USB 3.1 10Gbps 信号中继器（Redriver）`,spec:`Genesys GL9901VE（方形 QFN 封装）`,loc:`主板双 USB 接口旁并列的两颗方形芯片 · LA-L978P P.71–72`,desc:`只处理高速差分信号（TX/RX 10Gbps），不承担 5V VBUS 供电。如果仅有 VBUS 短路、未发生 5V 灌入高速差分脚，通常不会直接烧毁它们。`,bench:`拆副板后主板 USB 全面恢复，验证了排查初期“切忌盲动 UT11/UT12”的正确性。`}};function a(e){let t=`normal`,n=`u10`,r={normal:{label:`正常工况`,summary:`ADAPDET = 0V → PQB23 截止 → BQ24800 ACDET = 2.5V 放行 19.5V；EC_USB_EN = 3.3V，主板双口与副板 JUSB3 三路 5V 均正常输出。`,badge:`ALL RAILS NOMINAL`,tone:`ok`},"adapdet-open":{label:`场景 1 · ADAPDET 热断路`,summary:`开机 ~20 分钟后主板升温，FR-4 Z 轴膨胀撑开 PJP101 受损孔壁裂纹 → ADAPDET 悬空拉高 → PQB23 导通拉低 ACDET → BQ24800 关断 PQB11–14 停止充电。`,badge:`DC CHARGING CUTOFF`,tone:`warn`},"u10-short":{label:`场景 2 · 副板 U10 烧糊联锁`,summary:`CH340 裸线触发短路/反峰击穿副板 U10，+5VALW2 灌流致封装碳化且副板 VBUS 对地 0Ω；U10 击穿拖低公共 EC_USB_EN → 主板 UT4（JUSB2）连带停摆，仅 US1（JUSB1）存活。`,badge:`U10 CHARRED · EN PULLED LOW`,tone:`bad`},"detach-recover":{label:`场景 3 · 拆离副板恢复`,summary:`断开副板 JIO1 / JIO2 排线彻底隔离 U10 短路点；EC_USB_EN 恢复 3.3V → 主板 UT4 正常开启输出 5V，主板双口压降 0.543V / 0.573V 全部恢复工作。`,badge:`MAINBOARD USB RECOVERED`,tone:`ok`}},a=()=>{let o=r[t],s=i[n],c=t!==`adapdet-open`,l=t===`u10-short`,u=t===`detach-recover`,d=!l,f=c?`#188038`:`#e37400`,p=l?`#d93025`:`#4285f4`,m=l?`#d93025`:u?`#80868b`:`#188038`,h=d?`#188038`:`#e37400`,g=(e,t,r=!1)=>{let i=n===e;return`fill="${i?t+`22`:`var(--bg)`}" stroke="${t}" stroke-width="${i?`2.5`:`1.4`}" ${r?`stroke-dasharray="5 3"`:``}`};e.innerHTML=`
        <div class="lab-card nlab-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">SCHEMATIC POWER &amp; CONTROL TOPOLOGY · 整机供电与联锁拓扑</span>
              <h4>LA-L978P 主板 + 455PT9B0L01 副板双轨交互原理拓扑（点击芯片查参数 / 切换故障工况）</h4>
            </div>
            <div class="lab-controls" role="toolbar" aria-label="供电工况切换">
              ${Object.keys(r).map(e=>`<button type="button" class="lab-chip ${t===e?`active`:``}" data-sc="${e}">${r[e].label}</button>`).join(``)}
            </div>
          </div>

          <div class="nlab-status-bar tone-${o.tone}">
            <span class="nlab-status-pill">${o.badge}</span>
            <p>${o.summary}</p>
          </div>

          <div class="rlab-canvas">
            <div class="nsvg-topo-wrap">
              <svg viewBox="0 0 880 438" width="100%" style="height:auto;display:block" role="img" aria-label="LA-L978P DC输入与USB三路供电拓扑图">
                <defs>
                  <marker id="arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L8 5 L0 9 z" fill="#188038"/></marker>
                  <marker id="arr-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L8 5 L0 9 z" fill="#e37400"/></marker>
                  <marker id="arr-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L8 5 L0 9 z" fill="#d93025"/></marker>
                  <marker id="arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L8 5 L0 9 z" fill="#4285f4"/></marker>
                </defs>

                <!-- Zone A: DC & Charger Rail -->
                <rect x="10" y="10" width="860" height="190" rx="12" fill="var(--surface)" stroke="var(--line-soft)" stroke-width="1.2"/>
                <text x="24" y="30" fill="var(--muted)" font-size="10.5" font-weight="700" font-family="ui-monospace, monospace">A · DC 19.5V INPUT &amp; ADAPDET DETECTION RAIL (LA-L978P P.82 / P.85)</text>

                <!-- Main power line: PJP101 -> PQB11-14 -> VRM -->
                <path d="M 164 78 L 230 78" fill="none" stroke="${f}" stroke-width="2.4" marker-end="url(#${c?`arr-g`:`arr-o`})"/>
                <text x="197" y="70" text-anchor="middle" fill="${f}" font-size="9.5" font-family="ui-monospace, monospace">19.5V</text>
                <path d="M 382 78 L 456 78" fill="none" stroke="${f}" stroke-width="2.4" ${c?``:`stroke-dasharray="5 3"`} marker-end="url(#${c?`arr-g`:`arr-o`})"/>
                <text x="419" y="70" text-anchor="middle" fill="${f}" font-size="9.5" font-family="ui-monospace, monospace">${c?`+19VB`:`CUTOFF`}</text>

                <!-- ADAPDET cross-board line: PJP101 -> PQB23 -> PUB1 -->
                <path d="M 94 114 L 94 160 L 230 160" fill="none" stroke="${c?`#4285f4`:`#d93025`}" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#${c?`arr-b`:`arr-r`})"/>
                <text x="162" y="152" text-anchor="middle" fill="${c?`#4285f4`:`#d93025`}" font-size="9.5" font-weight="700" font-family="ui-monospace, monospace">${c?`ADAPDET = 0V (跨板线)`:`ADAPDET 断路悬空!`}</text>

                <path d="M 382 160 L 456 160" fill="none" stroke="${c?`#4285f4`:`#d93025`}" stroke-width="2" marker-end="url(#${c?`arr-b`:`arr-r`})"/>
                <text x="419" y="152" text-anchor="middle" fill="${c?`#4285f4`:`#d93025`}" font-size="9.5" font-family="ui-monospace, monospace">${c?`ACDET 2.5V`:`ACDET 拉低!`}</text>

                <!-- PUB1 ACDRV back to PQB11-14 -->
                <path d="M 538 128 L 538 116 L 306 116 L 306 108" fill="none" stroke="${f}" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#${c?`arr-g`:`arr-o`})"/>
                <text x="422" y="111" text-anchor="middle" fill="${f}" font-size="9" font-family="ui-monospace, monospace">${c?`ACDRV ~25V 导通隔离管`:`ACDRV 关断`}</text>

                <!-- PUB1 -> Battery -->
                <path d="M 622 160 L 690 160" fill="none" stroke="${f}" stroke-width="2" marker-end="url(#${c?`arr-g`:`arr-o`})"/>
                <text x="656" y="152" text-anchor="middle" fill="var(--muted)" font-size="9" font-family="ui-monospace, monospace">PLB11/PQB2</text>

                <!-- Nodes Zone A -->
                <g data-part="pjp101" style="cursor:pointer">
                  <rect x="24" y="48" width="140" height="66" rx="9" ${g(`pjp101`,c?`#e37400`:`#d93025`)}/>
                  <text x="94" y="69" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700" font-family="ui-monospace, monospace">PJP101 DC母座</text>
                  <text x="94" y="86" text-anchor="middle" fill="var(--muted)" font-size="9.5" font-family="'Noto Sans SC', sans-serif">后置凸起 · 5.5×1.7mm</text>
                  <text x="94" y="102" text-anchor="middle" fill="${c?`#e37400`:`#d93025`}" font-size="9.5" font-family="ui-monospace, monospace">独立 ADAPDET 开关脚</text>
                </g>

                <g data-part="pqb11" style="cursor:pointer">
                  <rect x="232" y="48" width="150" height="58" rx="9" ${g(`pqb11`,f)}/>
                  <text x="307" y="69" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700" font-family="ui-monospace, monospace">PQB11–14 + R005</text>
                  <text x="307" y="86" text-anchor="middle" fill="var(--muted)" font-size="9.5" font-family="'Noto Sans SC', sans-serif">输入隔离 MOS · 5mΩ 检流</text>
                  <text x="307" y="99" text-anchor="middle" fill="${f}" font-size="9" font-family="ui-monospace, monospace">${c?`ON · 19.5V 直通`:`OFF · 切断主供电`}</text>
                </g>

                <g data-part="vrm" style="cursor:pointer">
                  <rect x="458" y="48" width="394" height="58" rx="9" ${g(`vrm`,`#4285f4`)}/>
                  <text x="655" y="69" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700" font-family="'Noto Sans SC', sans-serif">CPU + GPU 核心多相 VRM（物理隔断主板前后两区）</text>
                  <text x="655" y="87" text-anchor="middle" fill="var(--muted)" font-size="9.8" font-family="ui-monospace, monospace">+19VB 公共点就近直喂 · 80%+ 整机功耗 · 金属背板发热源</text>
                </g>

                <g data-part="pqb23" style="cursor:pointer">
                  <rect x="232" y="132" width="150" height="54" rx="9" ${g(`pqb23`,c?`#4285f4`:`#d93025`)}/>
                  <text x="307" y="153" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700" font-family="ui-monospace, monospace">PQB23 (2N7002KW)</text>
                  <text x="307" y="170" text-anchor="middle" fill="${c?`#188038`:`#d93025`}" font-size="9.5" font-family="'Noto Sans SC', sans-serif">${c?`截止（放行 ACDET）`:`导通（拉死 ACDET）`}</text>
                </g>

                <g data-part="pub1" style="cursor:pointer">
                  <rect x="458" y="132" width="164" height="54" rx="9" ${g(`pub1`,f)}/>
                  <text x="540" y="153" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700" font-family="ui-monospace, monospace">PUB1 · BQ24800</text>
                  <text x="540" y="170" text-anchor="middle" fill="${f}" font-size="9.5" font-family="ui-monospace, monospace">${c?`ACOK=HIGH · 正常充电`:`ACOK=LOW · 蜂鸣切电池`}</text>
                </g>

                <g data-part="pub1" style="cursor:pointer">
                  <rect x="692" y="132" width="160" height="54" rx="9" fill="var(--bg)" stroke="var(--line)" stroke-width="1.2"/>
                  <text x="772" y="153" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="700" font-family="ui-monospace, monospace">AP21D8M 电池组</text>
                  <text x="772" y="170" text-anchor="middle" fill="var(--muted)" font-size="9.5" font-family="'Noto Sans SC', sans-serif">机身最前排 · 紧邻充电区</text>
                </g>

                <!-- Zone B: USB 5V & EC_USB_EN Rail -->
                <rect x="10" y="214" width="860" height="214" rx="12" fill="var(--surface)" stroke="var(--line-soft)" stroke-width="1.2"/>
                <text x="24" y="234" fill="var(--muted)" font-size="10.5" font-weight="700" font-family="ui-monospace, monospace">B · USB 5V THREE-WAY DISTRIBUTION &amp; SHARED EC_USB_EN INTERLOCK (LA-L978P P.71–73 + 455PT9B0L01)</text>

                <!-- +5VALW source -->
                <rect x="24" y="284" width="110" height="72" rx="9" fill="var(--bg)" stroke="#4285f4" stroke-width="1.5"/>
                <text x="79" y="308" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700" font-family="ui-monospace, monospace">+5VALW</text>
                <text x="79" y="324" text-anchor="middle" fill="var(--muted)" font-size="9.5" font-family="ui-monospace, monospace">+5VALW2</text>
                <text x="79" y="341" text-anchor="middle" fill="#4285f4" font-size="9" font-family="'Noto Sans SC', sans-serif">5–10A+ 上游轨</text>

                <!-- Branches from +5VALW -->
                <path d="M 134 304 C 158 304, 158 268, 188 268" fill="none" stroke="#188038" stroke-width="2" marker-end="url(#arr-g)"/>
                <path d="M 134 320 L 188 320" fill="none" stroke="${h}" stroke-width="2" marker-end="url(#${d?`arr-g`:`arr-o`})"/>
                <path d="M 134 336 C 158 336, 158 378, 188 378" fill="none" stroke="${m}" stroke-width="2" ${u?`stroke-dasharray="4 4"`:``} marker-end="url(#${l?`arr-r`:`arr-g`})"/>

                <!-- US1 -->
                <g data-part="us1" style="cursor:pointer">
                  <rect x="190" y="246" width="194" height="44" rx="8" ${g(`us1`,`#188038`)}/>
                  <text x="287" y="264" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="700" font-family="ui-monospace, monospace">US1 (SLGC55544/CW3046)</text>
                  <text x="287" y="280" text-anchor="middle" fill="#188038" font-size="9.5" font-family="ui-monospace, monospace">独立使能 → 主板 JUSB1 (0.573V)</text>
                </g>

                <!-- UT4 -->
                <g data-part="ut4" style="cursor:pointer">
                  <rect x="190" y="298" width="194" height="46" rx="8" ${g(`ut4`,h)}/>
                  <text x="287" y="317" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="700" font-family="ui-monospace, monospace">UT4 (SY6288C20AAC)</text>
                  <text x="287" y="334" text-anchor="middle" fill="${h}" font-size="9.5" font-family="ui-monospace, monospace">${d?`正常开启 5V → JUSB2 (0.543V)`:`EN 被拉低 · 0V 无输出!`}</text>
                </g>

                <!-- U10 -->
                <g data-part="u10" style="cursor:pointer">
                  <rect x="190" y="354" width="194" height="54" rx="8" ${g(`u10`,m,u)}/>
                  <text x="287" y="374" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="700" font-family="ui-monospace, monospace">副板 U10 (SY6288C20AAC)</text>
                  <text x="287" y="391" text-anchor="middle" fill="${m}" font-size="9.5" font-family="ui-monospace, monospace">${l?`碳化炸毁 · VBUS 对地 0Ω!`:u?`已拔离 JIO1/JIO2 隔离`:`正常开启 5V → JUSB3`}</text>
                </g>

                <!-- Shared EC_USB_EN box -->
                <g data-part="ec_en" style="cursor:pointer">
                  <rect x="444" y="302" width="176" height="92" rx="10" ${g(`ec_en`,p,!0)}/>
                  <text x="532" y="324" text-anchor="middle" fill="${p}" font-size="11.5" font-weight="700" font-family="ui-monospace, monospace">EC_USB_EN 公共总线</text>
                  <text x="532" y="343" text-anchor="middle" fill="var(--ink)" font-size="10" font-family="'Noto Sans SC', sans-serif">并联控 UT4 Pin4 与 U10 Pin4</text>
                  <text x="532" y="361" text-anchor="middle" fill="${p}" font-size="9.8" font-weight="700" font-family="ui-monospace, monospace">${l?`状态: 被 U10 拉低 ≈ 0V`:u?`状态: 脱离拖累 → 3.3V`:`状态: 正常 3.3V 高电平`}</text>
                  <text x="532" y="379" text-anchor="middle" fill="var(--muted)" font-size="9" font-family="ui-monospace, monospace">经 JIO1 排座跨至 455PT9B0L01</text>
                </g>

                <!-- Links between EC_USB_EN and UT4 / U10 -->
                <path d="M 444 322 L 386 322" fill="none" stroke="${p}" stroke-width="1.8" stroke-dasharray="4 2" marker-end="url(#${l?`arr-r`:`arr-b`})"/>
                <path d="M 444 374 L 386 374" fill="none" stroke="${u?`#80868b`:p}" stroke-width="1.8" stroke-dasharray="4 3"/>
                ${u?`<text x="415" y="368" text-anchor="middle" fill="#188038" font-size="10" font-weight="700" font-family="ui-monospace, monospace">✂ 已断开</text>`:``}

                <!-- High-speed data path: CPU -> UT11/UT12 -->
                <g data-part="ut11" style="cursor:pointer">
                  <rect x="656" y="246" width="196" height="148" rx="10" ${g(`ut11`,`#4285f4`)}/>
                  <text x="754" y="270" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700" font-family="ui-monospace, monospace">UT11 / UT12 (GL9901VE)</text>
                  <text x="754" y="290" text-anchor="middle" fill="var(--muted)" font-size="10" font-family="'Noto Sans SC', sans-serif">USB 3.1 10Gbps 信号中继器</text>
                  <line x1="674" y1="302" x2="834" y2="302" stroke="var(--line-soft)" stroke-width="1"/>
                  <text x="754" y="322" text-anchor="middle" fill="var(--ink)" font-size="9.8" font-family="'Noto Sans SC', sans-serif">• 仅走高速差分信号 TX / RX</text>
                  <text x="754" y="340" text-anchor="middle" fill="var(--ink)" font-size="9.8" font-family="'Noto Sans SC', sans-serif">• 不承担 5V VBUS 供电回路</text>
                  <text x="754" y="358" text-anchor="middle" fill="#188038" font-size="9.8" font-weight="600" font-family="'Noto Sans SC', sans-serif">• 本次故障未伤及，切忌盲换</text>
                  <text x="754" y="378" text-anchor="middle" fill="var(--muted)" font-size="9" font-family="ui-monospace, monospace">CPU USB PHY ⇄ JUSB1 / JUSB2</text>
                </g>

                <path d="M 384 268 L 654 268" fill="none" stroke="var(--line)" stroke-width="1.2" stroke-dasharray="3 3"/>
                <text x="532" y="262" text-anchor="middle" fill="var(--muted)" font-size="9" font-family="ui-monospace, monospace">数据线独立于 5V 供电开关</text>
              </svg>
            </div>
          </div>

          <div class="nlab-part-card" aria-live="polite">
            <div class="nlab-part-head">
              <strong>${s.name}</strong>
              <code>${s.spec}</code>
            </div>
            <div class="nlab-part-loc">${s.loc}</div>
            <div class="nlab-part-cols">
              <div>
                <span>电路角色</span>
                <p>${s.desc}</p>
              </div>
              <div>
                <span>本机实测与排障记录</span>
                <p>${s.bench}</p>
              </div>
            </div>
          </div>
        </div>
      `,e.querySelectorAll(`[data-sc]`).forEach(e=>{e.addEventListener(`click`,()=>{t=e.dataset.sc,t===`adapdet-open`?n=`pqb23`:t===`u10-short`?n=`u10`:t===`detach-recover`&&(n=`ec_en`),a()})}),e.querySelectorAll(`[data-part]`).forEach(e=>{e.addEventListener(`click`,()=>{n=e.dataset.part,a()})})};a()}function o(e){let t=`heated-crack`,n={seated:{btn:`正常完全插入`,steps:[{title:`1. PJP101 机械触点`,val:`插头顶合底部微动弹片`,state:`ok`},{title:`2. ADAPDET 信号`,val:`拉低至 0V（接 GND）`,state:`ok`},{title:`3. PQB23 (2N7002)`,val:`Vgs = 0V → 截止关断`,state:`ok`},{title:`4. BQ24800 ACDET`,val:`分压正常 2.4–2.6V`,state:`ok`},{title:`5. 整机充电状态`,val:`ACOK=H · ACDRV≈25V 正常充`,state:`ok`}],note:`原厂设计逻辑：只要插头插到底且通路完好，ADAPDET 接地使 PQB23 截止，BQ24800 才会开启 PQB11–14 放行 19.5V。`},loose:{btn:`弹片塌陷 / 半插`,steps:[{title:`1. PJP101 机械触点`,val:`弹片疲劳/轻微旋转脱开`,state:`bad`},{title:`2. ADAPDET 信号`,val:`断开悬空 → 被上拉为高`,state:`bad`},{title:`3. PQB23 (2N7002)`,val:`Vgs > 阈值 → 导通接地`,state:`bad`},{title:`4. BQ24800 ACDET`,val:`被拉低至 < 2.4V（≈0V）`,state:`bad`},{title:`5. 整机充电状态`,val:`ACOK 跌落 → 蜂鸣切电池`,state:`bad`}],note:`这就是 Log 1 初期“插头 19V 根本没脱开，但旋转或往里压一点立刻掉电报警”的真正电学机理——防止高功率插头松动打火。`},"heated-crack":{btn:`20 分钟升温热断路`,steps:[{title:`1. 冷机刚上电`,val:`裂开沉铜勉强压紧导通`,state:`warn`},{title:`2. 20min 整机升温`,val:`FR-4 Z轴膨胀 3–4× 铜`,state:`bad`},{title:`3. ADAPDET 通孔`,val:`孔壁裂纹被顶开 → 断路`,state:`bad`},{title:`4. PQB23 → ACDET`,val:`PQB23 导通拉死 ACDET`,state:`bad`},{title:`5. 最终处置`,val:`跨板飞线绕开报废通孔`,state:`ok`}],note:`复盘 Log 1 误判的关键：补焊旁边 GND 脚时热传导曾让裂隙短暂回流复位，撑了 40 分钟与第一天，随后冷热循环彻底拉断。`},"meter-test":{btn:`万用表 10 秒甄别法`,steps:[{title:`1. 彻底断电`,val:`拔电池 + 拔适配器`,state:`ok`},{title:`2. 表笔接法`,val:`黑笔接主板 GND，红笔点飞线`,state:`ok`},{title:`3. 空口测阻值`,val:`高阻(数kΩ+) = 保留开关；~0Ω = 强行接地`,state:`warn`},{title:`4. 插不带电 DC 头`,val:`高阻瞬间变 ~0Ω → 确认修复断线`,state:`ok`},{title:`5. 走线加固`,val:`高温聚酰亚胺胶带分段贴牢`,state:`ok`}],note:`无需拆线即可确认维修师傅是“恢复原厂检测链路”还是“永久接地绕过”，结合实拍焊点（独立小脚）已高度指向前者。`}},r=()=>{let i=n[t];e.innerHTML=`
        <div class="lab-card nlab-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">SIGNAL FLOWCHART · ADAPDET 状态机与热断路演化流程</span>
              <h4>为什么 19.5V 没断，笔记本却照样蜂鸣停充？</h4>
            </div>
            <div class="lab-controls">
              ${Object.keys(n).map(e=>`<button type="button" class="lab-chip ${t===e?`active`:``}" data-m="${e}">${n[e].btn}</button>`).join(``)}
            </div>
          </div>

          <div class="nlab-flow-row">
            ${i.steps.map((e,t)=>`
                  <div class="nlab-flow-node st-${e.state}">
                    <strong>${e.title}</strong>
                    <span>${e.val}</span>
                  </div>
                  ${t<i.steps.length-1?`<div class="nlab-flow-arrow" aria-hidden="true">→</div>`:``}
                `).join(``)}
          </div>
          <p class="nlab-flow-note">${i.note}</p>
        </div>
      `,e.querySelectorAll(`[data-m]`).forEach(e=>{e.addEventListener(`click`,()=>{t=e.dataset.m,r()})})};r()}function s(e){let t=.2,n=120,r=[{label:`纯电阻 10Ω (理论假设)`,r:10,dt:1e3},{label:`受损 CH340 导通 (1.5Ω)`,r:1.5,dt:300},{label:`硬短路/闩锁 (0.2Ω)`,r:.2,dt:180},{label:`裸线打火瞬断反峰`,r:.2,dt:80}],i=()=>{let a=2.8,o=5/(t+.08),s=`正常线性导通区`,c=o,l=c*t;o>=3&&(a*t<1?(c=a,l=c*t,s=`短路折返限流区 (I_FBC ≈ 2.8A)`):(c=3,l=c*t,s=`恒流限流区 (I_LIM ≈ 3.0A)`));let u=Math.max(0,5-l)*c,d=u/.4,f=Math.min(999,25+u*250),p=.3*1e-6*c/(n*1e-9),m=5+p,h=u>1,g=m>6,_=h||g,v=Math.min(100,u/14*100),y=Math.min(100,m/16*100);e.innerHTML=`
        <div class="lab-card nlab-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">THERMAL &amp; BREAKDOWN MODEL · SY6288C20AAC (SOT23-5) 烧毁量化模型</span>
              <h4>断电 10Ω 与通电硬短路/打火：芯片内部到底承受了多少瓦与多少伏？</h4>
            </div>
            <div class="lab-controls">
              ${r.map((e,r)=>`<button type="button" class="lab-chip ${Math.abs(t-e.r)<.05&&Math.abs(n-e.dt)<20?`active`:``}" data-p="${r}">${e.label}</button>`).join(``)}
            </div>
          </div>

          <div class="nlab-sliders">
            <label>
              <span>外设上电动态等效阻抗 <strong>${t.toFixed(1)} Ω</strong></span>
              <input type="range" id="nitro-r" min="0.1" max="12" step="0.1" value="${t}" />
            </label>
            <label>
              <span>裸线弹跳打火瞬断时间 Δt <strong>${n} ns</strong>（按 L≈0.3µH 飞线回路估算）</span>
              <input type="range" id="nitro-dt" min="50" max="1000" step="10" value="${n}" />
            </label>
          </div>

          <div class="nlab-sim-grid">
            <div class="nlab-sim-kpi">
              <span>工作区间</span>
              <strong style="font-size:13.5px">${s}</strong>
            </div>
            <div class="nlab-sim-kpi">
              <span>实流电流 / 输出电压</span>
              <strong>${c.toFixed(2)} A · ${l.toFixed(2)} V</strong>
            </div>
            <div class="nlab-sim-kpi ${h?`is-bad`:`is-ok`}">
              <span>SOT23-5 芯片瞬时耗散</span>
              <strong>${u.toFixed(2)} W (${d.toFixed(1)}× 0.4W)</strong>
            </div>
            <div class="nlab-sim-kpi ${g?`is-bad`:`is-ok`}">
              <span>断流尖峰电压 (耐压 6V)</span>
              <strong>${m.toFixed(1)} V ${g?`· 超耐压击穿!`:`· 安全`}</strong>
            </div>
          </div>

          <div class="nlab-meters">
            <div class="nlab-meter-row">
              <div class="nlab-meter-head">
                <span>芯片瞬时功耗 vs SOT23-5 上限（0.4W 标准 / 1.0W 强铺铜）</span>
                <strong>${u.toFixed(2)} W（等效稳态结温 ${f>=999?`>999`:Math.round(f)}°C）</strong>
              </div>
              <div class="nlab-bar-track">
                <div class="nlab-bar-fill ${h?`bad`:`ok`}" style="width:${v}%"></div>
                <div class="nlab-bar-mark" style="left:7.1%" title="1.0W 封装上限"></div>
              </div>
            </div>

            <div class="nlab-meter-row">
              <div class="nlab-meter-head">
                <span>打火瞬态峰值电压 vs SY6288C 绝对最大耐压（6.0V）</span>
                <strong>${m.toFixed(1)} V（反峰 +${p.toFixed(1)} V）</strong>
              </div>
              <div class="nlab-bar-track">
                <div class="nlab-bar-fill ${g?`bad`:`ok`}" style="width:${y}%"></div>
                <div class="nlab-bar-mark" style="left:37.5%" title="6.0V Absolute Max"></div>
              </div>
            </div>
          </div>

          <p class="nlab-flow-note ${_?`warn-text`:``}">
            ${_?`结论：一旦进入 11–14W 瞬态热冲击或 >6V 感性击穿区，内部 MOSFET 击穿后过温保护（150°C 关断/130°C 重试）即彻底失灵，上游 5–10A+ 的 +5VALW 供电轨会直接把 SOT23-5 环氧封装烧至碳化。`:`结论：若外设真是 10Ω 线性纯电阻且接触稳固，芯片压降仅 ~0.04V、耗散约 0.02W，温升仅约 5°C，绝不可能把 SY6288C20AAC 烧糊。`}
          </p>
        </div>
      `,e.querySelectorAll(`[data-p]`).forEach(e=>{e.addEventListener(`click`,()=>{let a=r[Number(e.dataset.p)];t=a.r,n=a.dt,i()})}),e.querySelector(`#nitro-r`)?.addEventListener(`input`,e=>{t=Number(e.target.value),i()}),e.querySelector(`#nitro-dt`)?.addEventListener(`input`,e=>{n=Number(e.target.value),i()})};i()}function c(e){let t=[{num:`01`,title:`彻底断电与二极管压降初筛`,tag:`断电 · 二极管挡`,summary:`先拔电池和适配器，绝不在短路未排除时反复上电。红表笔接主板 GND，黑表笔测各 USB 口 VBUS（蓝色舌片朝下、正对插口最右侧长触点）。`,bench:`本机实测：主板 USB ① = 0.543V、主板 USB ② = 0.573V（均无对地短路）；副板 JUSB3 ≈ 0.000V（硬短路实锤）。`,rule:`直接用公头转接板引出引脚测量，避免表笔滑触金属屏蔽壳造成二次短路。`},{num:`02`,title:`物理拆离故障副板，隔离公共使能总线`,tag:`隔离 · JIO1 / JIO2`,summary:`断开副板宽排线（JIO2）与供电控制排线（JIO1），绝缘后单主板开机复测双 USB，验证主板故障口是不是被副板拉低 EC_USB_EN 拖累。`,bench:`本机实测：拆掉 455PT9B0L01 副板重新上电后，主板原本失效的 USB 口立即恢复正常，直接排除主板永久硬件损毁。`,rule:`未做物理隔离和带电电压复测前，严禁贸然吹换主板 UT11/UT12（GL9901VE）或 UT4。`},{num:`03`,title:`若仍失效：带电直流挡区分“供电”还是“数据”`,tag:`带电 · 直流电压挡`,summary:`表笔换回黑接 GND、红接 VBUS 测工作电压。5V 正常但鼠键不认→查数据线/ESD/控制器；仅 USB 3.0 失效→查 UT11/UT12；0V→查 UT4（Pin 5 IN=5V、Pin 4 EN=3.3V、Pin 1 OUT=5V）。`,bench:`本机在第 02 步已直接恢复，省去所有主板动刀风险。`,rule:`测电压优先在引脚背面滤波电容或转接板上落笔，勿把表笔尖直接探入通电母座内部。`},{num:`04`,title:`副板 U10 拆修前必测：碳化漏电排查`,tag:`副板 · 455PT9B0L01`,summary:`风枪拆掉炸毁的 U10（SY6288C20AAC）并彻底刮除碳化发黑的环氧/阻焊层（碳化 PCB 自身导电漏电），再分测 IN(5)、OUT(1)、EN(4) 对地(2) 阻值。`,bench:`若拆掉 U10 后 0Ω 短路消失且各脚对地恢复正常，换一颗 SY6288C20AAC 即可；若碳化已烧穿内层，直接更换整块副板更划算。`,rule:`严禁在 U10 位置直接飞锡短接 IN 与 OUT——一旦再遇外设短路将直接拉爆主板 +5VALW 主供电。`},{num:`05`,title:`DC 极长飞线性质校验（补断线 vs 永久接地）`,tag:`断电 · 电阻挡`,summary:`拔电池、拔充电器，黑笔接主板 GND，红笔点飞线任意一端：先测空口阻值，再插入“未通市电”的 DC 插头看阻值是否跳变。`,bench:`空口高阻（数 kΩ 以上）+ 插头插入瞬间归零（~0Ω）= 原厂防半插检测有效；空口即 ~0Ω = 永久接地绕过。结合实拍焊点（独立小脚），本机为补断线修复。`,rule:`无论哪种，必须用耐高温聚酰亚胺胶带把横跨散热背板与 PCV136–138 的漆包线分段贴牢。`},{num:`06`,title:`断电重装后 BIOS VMD 启动校验`,tag:`固件 · Main 页`,summary:`拆机彻底断电池常导致 CMOS 复位并改写 Intel VMD 状态，表现为 Windows 启动报 INACCESSIBLE_BOOT_DEVICE (0x7B)。`,bench:`开机连按 F2 → 切至 Main 页面 → 按隐藏组合键 Ctrl + S → 调出 VMD Controller 恢复原设置 → F10 保存即进系统。`,rule:`看到 0x7B 说明主板自检和内核引导已过关，切忌误判主板拆焊损坏而二次返工。`}],n=0,r=()=>{let i=t[n];e.innerHTML=`
        <div class="lab-card nlab-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">DIAGNOSTIC SOP FLOW · 笔记本板级故障排查标准决策流</span>
              <h4>六步实操排障链路（从断电测量到隔离恢复，点击各阶段查看表笔与判据）</h4>
            </div>
          </div>

          <div class="rlab-pipe-steps">
            ${t.map((e,t)=>`
                  <button type="button" class="rlab-pipe-btn ${n===t?`active`:``}" data-idx="${t}">
                    <span class="rlab-step-num">STEP ${e.num}</span>
                    <strong>${e.title}</strong>
                    <small>${e.tag}</small>
                  </button>
                `).join(``)}
          </div>

          <div class="rlab-pipe-detail" aria-live="polite">
            <div class="rlab-pipe-meta">
              <code>STEP ${i.num} · ${i.title}</code>
              <span>${i.tag}</span>
            </div>
            <p class="rlab-pipe-summary">${i.summary}</p>
            <div class="rlab-pipe-cols">
              <div>
                <strong>本机实测与验证结果</strong>
                <p>${i.bench}</p>
              </div>
              <div>
                <strong>红线规范</strong>
                <p>${i.rule}</p>
              </div>
            </div>
          </div>
        </div>
      `,e.querySelectorAll(`[data-idx]`).forEach(e=>{e.addEventListener(`click`,()=>{n=Number(e.dataset.idx),r()})})};r()}function l(){document.querySelectorAll(`[data-nitro-lab]`).forEach(e=>{let t=e.dataset.nitroLab;t===`fault-tree`?r(e):t===`power-topology`?a(e):t===`adapdet-flow`?o(e):t===`u10-thermal`?s(e):t===`triage-flow`&&c(e)})}document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,l,{once:!0}):l();