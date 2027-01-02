var e=[{id:`L1`,num:`L1`,name:`Top · 表层贴装与短扇出`,kind:`sig`,copper:`0.5oz 基铜 + 电镀 ≈ 1.0–1.2oz`,role:`承载 CPU/GPU BGA、内存槽、多相 DrMOS、大合金电感、PJP101/JUSBC1 接口与主控芯片（RT3624BE、RTS5452H、JHL8040R、ENE EC）。`,impedance:`微带线（Microstrip），参考 L2 GND1；USB 90Ω / PCIe 85Ω / 单端 50Ω。`,boardEvidence:`图 3 正面实拍可见 CPU 供电多相电感与固态电容、RT3624BE、RTS5452H、Intel JHL8040R 与 YT1 晶振。`},{id:`L2`,num:`L2`,name:`GND1 · 主参考地平面`,kind:`gnd`,copper:`1.0oz 整片完整铜皮`,role:`紧贴 L1 与 L3 之间，为正面高速信号（如 JHL8040R 40Gbps 雷电差分对）与内层 L3 带状线提供最短零割裂回流路径。`,impedance:`全板参考基准面（Reference Plane），仅在 BGA 与高压隔离处做局部避让（Anti-pad）。`,boardEvidence:`PJP101 外壳地槽通过全通孔直连 L2/L5/L9 三层整片地铜皮，造成极强吸热效应（10 元烙铁拆不动的主因）。`},{id:`L3`,num:`L3`,name:`Sig1 · 内层高速带状线 1`,kind:`sig`,copper:`0.5oz 细线蚀刻层`,role:`夹在 L2(GND1) 与 L4/L5 之间构成全屏蔽带状线（Stripline），走 DDR5 数据组、PCIe Gen4 x4（M.2 槽 ①/②）与部分 10Gbps USB 主干线。`,impedance:`双参考带状线，抗外界 EMI 极强，线宽通常仅 3–4 mil（~0.08–0.10mm）。`,boardEvidence:`从 CPU 扇出到左翼双 M.2 槽与 USB 区的长距离高速线主要隐身在 L3 与 L8 内层。`},{id:`L4`,num:`L4`,name:`PWR1 · 系统主电源分割平面`,kind:`pwr`,copper:`1.0–2.0oz 大铜皮分割岛`,role:`按电压域切割成大片铜皮岛：+19VB（B+ 公共点）、+5VALW、+3VALW、DDR5 VDDQ 与显存辅助轨。`,impedance:`大面积平面压低直流压降（IR Drop），同时与相邻 L5 GND2 构成天然高频平板寄生电容。`,boardEvidence:`DC 口背面的 PQB11–14 与 R005 通过密集过孔群把 19.5V 直接灌入 L4 的 +19VB 公共点铜皮直喂 CPU/GPU。`},{id:`L5`,num:`L5`,name:`GND2 · 中央屏蔽地平面`,kind:`gnd`,copper:`1.0oz 整片屏蔽铜皮`,role:`核心芯板（Core）附近的中央屏蔽层，把上半板的 PWR1/Sig1 与下半板的控制层/大电流核心供电层彻底隔开。`,impedance:`阻断大电流 VRM 开关噪声向下或向上耦合到高速差分线与敏感音频/检测电路。`,boardEvidence:`在图 6 左侧 UA1（Realtek ALC287）音频区下方，地平面会做局部独立模拟地岛（AGND）并通过磁珠单点桥接。`},{id:`L6`,num:`L6`,name:`Sig2 · 内层中低速控制与互联`,kind:`sig`,copper:`0.5oz 常规信号层`,role:`承载跨整板的直流控制信号、SMBus/I2C 遥测线、eSPI 通信、键盘矩阵扫描、EC 使能线与功率检测线。`,impedance:`对长度不敏感（微安级直流或 kHz–MHz 低速），可跨越 15cm 穿板布线。`,boardEvidence:`本机 DC 的 ADAPDET、USB 公共使能 EC_USB_EN、BQ24800 的 SMBus 与 uS5651A 遥测线均埋于此类内层。`},{id:`L7`,num:`L7`,name:`PWR2 · CPU/GPU 百安培核心供电层`,kind:`pwr`,copper:`2.0oz 厚铜（局部并联多层）`,role:`专供 CPU Core（VCC_CORE）、核显 AXG 与 RTX 独显核心（NVVDD/FBVDDQ）的 0.8–1.2V / 60–100A+ 超低阻大电流铜岛。`,impedance:`必须与多颗 330µF 聚合物钽电容及背面 0201 MLCC 垂直短接，将目标阻抗压至 1–2mΩ 级。`,boardEvidence:`对应图 4/图 5 中央散热背板下方区域，正面为十几相合金电感，背面为整排 PCV136–430 电容与镂空窗 MLCC。`},{id:`L8`,num:`L8`,name:`Sig3 · 内层高速带状线 2`,kind:`sig`,copper:`0.5oz 细线蚀刻层`,role:`紧贴 L9(GND3) 上方，承接 DisplayPort 8.1Gbps（PS8461E 独显直连 MUX）、GPU 显存位宽扇出与 USB 3.2 背面换层通道。`,impedance:`90Ω / 85Ω 严格控阻差分层；与 L10 背面芯片之间仅隔 L9 地层，换层孔极短（减少 Stub 残桩反射）。`,boardEvidence:`图 2 中 UT12 右下两对 90Ω 差分线在板边打孔潜入的正是紧邻 L9 的高速内层。`},{id:`L9`,num:`L9`,name:`GND3 · 底层完整参考地平面`,kind:`gnd`,copper:`1.0oz 整片完整铜皮`,role:`紧贴 L10 背面下方，为背面 UT11/UT12（10Gbps）、PS8461E（8.1Gbps）以及芯片正下方退耦电容提供超低电感回流地。`,impedance:`图 2 高速 USB 换层信号孔旁紧贴的 2–4 个伴生过孔，正是把 L9 与上层 L2/L5 地平面就近缝合。`,boardEvidence:`图 2/图 6 背面肉眼可见大片均匀蓝油覆铜与规则地过孔墙（Via Fence），背后紧贴着 L9 完整地平面。`},{id:`L10`,num:`L10`,name:`Bottom · 背面贴装与贴芯去耦`,kind:`sig`,copper:`0.5oz 基铜 + 电镀 ≈ 1.0–1.2oz`,role:`放置高密去耦 MLCC 阵（CPU/GPU 正背面）、聚合物钽电容、输入隔离 MOS（PQB11–14）、UT11/12、PS8461E、ALC287、uS5651A。`,impedance:`背面高速微带线（参考 L9 GND3）；图 2 清晰可见 90Ω 45° 差分对、0201 串联电容与入口 ESD。`,boardEvidence:`你本次上传的 6 张高清照片中，图 1、2、4、5、6 全部拍自 L10 背面，信息密度与正面相当。`}];function t(t){let n=`L10`,r=`vias`,i={vias:{label:`三种 HDI 过孔对照`,desc:`1-N-1 / 2-N-2 阶梯板同时存在三种孔：① 激光微盲孔（0.1mm，仅通 L1↔L2 或 L9↔L10，用于细密 BGA 扇出与极短接地）；② 内层埋孔（L2↔L9，压合前钻孔电镀，不占表层面积）；③ 贯通机械通孔 PTH（L1↔L10，用于插件焊脚与多地层缝合）。`},usb10g:{label:`10Gbps USB 换层与回流路径`,desc:`10Gbps（基频 5GHz）差分对从 L3/L8 内层带状线钻出到 L10 进 UT11/UT12 时，下方参考地从 L2/L5 切换为 L9。必须在信号过孔两侧 1mm 内打伴生回流地过孔（Stitching Vias），让高频返回电流就近垂直跃迁，否则环路电感飙升并炸毁眼图。`},vrm100a:{label:`100A 核心垂直馈电路径`,desc:`正面 L1 多相电感将 19.5V 降压至 ~1.0V 后灌入 L7 厚铜电源岛，再经芯片正下方几十上百颗并联过孔，垂直直达 L1 CPU/GPU 焊球与 L10 背面镂空窗内的 0201 MLCC 阵列——把高频瞬态电流的环路长度压缩到 < 1.5mm（板厚尺度）。`}},a=()=>{let o=e.find(e=>e.id===n)||e[0],s={sig:{fill:`rgba(66,133,244,0.16)`,stroke:`#4285f4`,text:`#1a73e8`},gnd:{fill:`rgba(24,128,56,0.16)`,stroke:`#188038`,text:`#188038`},pwr:{fill:`rgba(227,116,0,0.18)`,stroke:`#e37400`,text:`#c76b00`}},c=30+e.length*34+38,l=e.map((e,t)=>{let r=30+t*34,i=s[e.kind],a=e.id===n;return`
          <g data-layer="${e.id}" style="cursor:pointer">
            <rect x="24" y="${r}" width="446" height="26" rx="5" fill="${a?i.fill:`var(--bg)`}" stroke="${a?i.stroke:`var(--line)`}" stroke-width="${a?`2.2`:`1.1`}"/>
            <rect x="24" y="${r}" width="44" height="26" rx="5" fill="${i.stroke}" fill-opacity="${a?`0.92`:`0.72`}"/>
            <text x="46" y="${r+17}" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" font-family="ui-monospace, monospace">${e.num}</text>
            <text x="80" y="${r+17}" fill="var(--ink)" font-size="11.5" font-weight="${a?`700`:`600`}" font-family="'Noto Sans SC', sans-serif">${e.name}</text>
            <text x="458" y="${r+17}" text-anchor="end" fill="var(--muted)" font-size="9.8" font-family="ui-monospace, monospace">${e.kind.toUpperCase()}</text>
          </g>
        `}).join(``),u=e=>30+e*34+26/2,d=``;d=r===`vias`?`
          <!-- Microvia L1-L2 -->
          <rect x="506" y="30" width="16" height="60" rx="3" fill="#fbbc04" stroke="#c76b00" stroke-width="1.3"/>
          <text x="514" y="104" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="700" font-family="ui-monospace, monospace">盲孔</text>
          <text x="514" y="116" text-anchor="middle" fill="var(--muted)" font-size="9" font-family="ui-monospace, monospace">L1↔L2</text>

          <!-- Microvia L9-L10 -->
          <rect x="506" y="302" width="16" height="60" rx="3" fill="#fbbc04" stroke="#c76b00" stroke-width="1.3"/>
          <text x="514" y="296" text-anchor="middle" fill="var(--muted)" font-size="9" font-family="ui-monospace, monospace">L9↔L10</text>

          <!-- Buried via L2-L9 -->
          <rect x="570" y="64" width="18" height="264" rx="3" fill="#9334e6" fill-opacity="0.78" stroke="#9334e6" stroke-width="1.3"/>
          <text x="579" y="376" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="700" font-family="ui-monospace, monospace">埋孔</text>
          <text x="579" y="388" text-anchor="middle" fill="var(--muted)" font-size="9" font-family="ui-monospace, monospace">L2↔L9</text>

          <!-- PTH L1-L10 -->
          <rect x="636" y="30" width="20" height="332" rx="4" fill="#188038" fill-opacity="0.82" stroke="#188038" stroke-width="1.4"/>
          <text x="646" y="376" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="700" font-family="ui-monospace, monospace">通孔 PTH</text>
          <text x="646" y="388" text-anchor="middle" fill="var(--muted)" font-size="9" font-family="ui-monospace, monospace">L1↔L10</text>
        `:r===`usb10g`?`
          <!-- Signal path L8 -> L10 -->
          <path d="M 484 ${u(7)} L 548 ${u(7)} L 548 ${u(9)} L 656 ${u(9)}" fill="none" stroke="#4285f4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="548" cy="${u(7)}" r="4.5" fill="#4285f4"/>
          <circle cx="548" cy="${u(9)}" r="4.5" fill="#4285f4"/>
          <text x="606" y="${u(9)-10}" text-anchor="middle" fill="#4285f4" font-size="10" font-weight="700" font-family="ui-monospace, monospace">10Gbps 差分换层</text>

          <!-- Return current stitching GND via L5 <-> L9 -->
          <path d="M 484 ${u(4)} L 584 ${u(4)} L 584 ${u(8)} L 656 ${u(8)}" fill="none" stroke="#188038" stroke-width="2.4" stroke-dasharray="5 3"/>
          <rect x="578" y="${u(1)}" width="12" height="${u(8)-u(1)}" rx="3" fill="#188038" fill-opacity="0.3" stroke="#188038" stroke-width="1.4"/>
          <text x="626" y="${u(4)-8}" text-anchor="middle" fill="#188038" font-size="10" font-weight="700" font-family="ui-monospace, monospace">伴生回流地过孔</text>
          <text x="626" y="${u(4)+6}" text-anchor="middle" fill="var(--muted)" font-size="9" font-family="'Noto Sans SC', sans-serif">5GHz 返回电流直跳</text>
        `:`
          <!-- 100A vertical power column L7 -> L1 (CPU/GPU) and L7 -> L10 (0201 MLCC) -->
          <rect x="526" y="${u(0)}" width="24" height="${u(9)-u(0)}" rx="4" fill="rgba(234,67,53,0.18)" stroke="#d93025" stroke-width="1.6"/>
          <path d="M 484 ${u(6)} L 538 ${u(6)} L 538 ${u(0)}" fill="none" stroke="#d93025" stroke-width="3"/>
          <path d="M 538 ${u(6)} L 538 ${u(9)}" fill="none" stroke="#e37400" stroke-width="2.6" stroke-dasharray="4 2"/>
          <text x="614" y="${u(0)+4}" text-anchor="middle" fill="#d93025" font-size="10" font-weight="700" font-family="ui-monospace, monospace">L1 CPU/GPU BGA</text>
          <text x="614" y="${u(6)+4}" text-anchor="middle" fill="#e37400" font-size="10" font-weight="700" font-family="ui-monospace, monospace">L7 2oz 100A 铜岛</text>
          <text x="614" y="${u(9)+4}" text-anchor="middle" fill="#188038" font-size="10" font-weight="700" font-family="ui-monospace, monospace">L10 贴芯 0201 MLCC</text>
          <text x="614" y="${u(3)}" text-anchor="middle" fill="var(--muted)" font-size="9.5" font-family="'Noto Sans SC', sans-serif">并联通孔阵垂直馈电</text>
          <text x="614" y="${u(3)+14}" text-anchor="middle" fill="var(--muted)" font-size="9.5" font-family="'Noto Sans SC', sans-serif">环路长度 &lt; 1.5mm</text>
        `,t.innerHTML=`
        <div class="lab-card nlab-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">10-LAYER HDI STACKUP · 笔记本主板叠层剖面与过孔浏览器</span>
              <h4>为什么一块游戏本主板需要 8–10 层？点击任意铜层查看电气角色与本机实拍对应</h4>
            </div>
            <div class="lab-controls">
              <button type="button" class="lab-chip ${r===`vias`?`active`:``}" data-om="vias">盲孔 / 埋孔 / 通孔</button>
              <button type="button" class="lab-chip ${r===`usb10g`?`active`:``}" data-om="usb10g">10Gbps 换层回流</button>
              <button type="button" class="lab-chip ${r===`vrm100a`?`active`:``}" data-om="vrm100a">100A 垂直馈电</button>
            </div>
          </div>

          <div class="nlab-status-bar tone-ok">
            <span class="nlab-status-pill">${i[r].label}</span>
            <p>${i[r].desc}</p>
          </div>

          <div class="rlab-canvas">
            <div style="min-width:600px">
              <svg viewBox="0 0 696 ${c}" width="100%" style="height:auto;display:block" role="img" aria-label="10层游戏本主板叠层剖面图">
                <text x="24" y="15" fill="var(--muted)" font-size="10" font-weight="700" font-family="ui-monospace, monospace">COPPER LAYERS (CLICK ANY LAYER)</text>
                <text x="506" y="15" fill="var(--muted)" font-size="10" font-weight="700" font-family="ui-monospace, monospace">VIA &amp; CURRENT CROSS-SECTION</text>
                ${l}
                ${d}
              </svg>
            </div>
          </div>

          <div class="nlab-part-card" aria-live="polite">
            <div class="nlab-part-head">
              <strong>${o.num} · ${o.name}</strong>
              <code>${o.copper}</code>
            </div>
            <div class="nlab-ins-cols" style="margin-top:10px">
              <div class="rlab-block">
                <strong>布线与物理职责</strong>
                <p>${o.role}</p>
              </div>
              <div class="rlab-block">
                <strong>阻抗与参考平面</strong>
                <p>${o.impedance}</p>
              </div>
              <div class="rlab-block is-fix">
                <strong>本机 LA-L978P 实拍对应</strong>
                <p>${o.boardEvidence}</p>
              </div>
            </div>
          </div>
        </div>
      `,t.querySelectorAll(`[data-layer]`).forEach(e=>{e.addEventListener(`click`,()=>{n=e.dataset.layer,a()})}),t.querySelectorAll(`[data-om]`).forEach(e=>{e.addEventListener(`click`,()=>{r=e.dataset.om,a()})})};a()}function n(e){let t=15,n=8,r=.3,i=!0,a=[{label:`本机实况 (15cm + 1002 EQ + 0.3pF)`,cm:15,eq:8,esd:.3,via:!0},{label:`去掉 ReDriver 裸跑 15cm`,cm:15,eq:0,esd:.3,via:!0},{label:`误用普通 3.5pF 防护管`,cm:15,eq:8,esd:3.5,via:!0},{label:`换层漏打伴生回流地孔`,cm:15,eq:8,esd:.3,via:!1}],o=()=>{let s=t*.55+1.8,c=Math.max(0,(r-.3)*2.2),l=i?0:4.2,u=s+c+l,d=Math.max(1.5,u-n),f=8.5-d,p=Math.max(.06,Math.min(.92,.88-Math.max(0,d-2.5)*.085)),m=Math.min(.42,.06+(i?0:.14)+Math.max(0,r-.5)*.05+Math.max(0,d-6)*.025),h=f>=1?`ok`:f>=-2?`warn`:`bad`,g=h===`ok`?`10Gbps 眼图健康张开 · 稳定过 USB-IF 链路训练`:h===`warn`?`余量吃紧 · 遇长数据线易降速至 5Gbps 或丢包`:`眼图严重闭合 · 10Gbps 断连 / 强制回退 USB 2.0`,_=h===`ok`?`#188038`:h===`warn`?`#e37400`:`#d93025`,v=56*p,y=m*48,b=(e,t,n)=>{let r=78-v*t,i=78+v*t,a=20+e,o=360/2+e,s=340+e;return`
          <path d="M ${a} ${i} C ${a+56} ${i}, ${o-64} ${r}, ${o} ${r} C ${o+64} ${r}, ${s-56} ${i}, ${s} ${i}" fill="none" stroke="${_}" stroke-width="1.8" stroke-opacity="${n}"/>
          <path d="M ${a} ${r} C ${a+56} ${r}, ${o-64} ${i}, ${o} ${i} C ${o+64} ${i}, ${s-56} ${r}, ${s} ${r}" fill="none" stroke="${_}" stroke-width="1.8" stroke-opacity="${n}"/>
        `},x=[b(0,1,.95),b(-y*.6,.92,.5),b(y*.6,.92,.5),b(-y,.82,.28),b(y,.82,.28)].join(``);e.innerHTML=`
        <div class="lab-card nlab-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">10GBPS HIGH-SPEED SI LAB · USB 3.2 GEN 2 (5GHZ) 眼图与损耗仿真</span>
              <h4>为什么左翼 USB 必须加 UT11/UT12 中继器、0.3pF ESD 和伴生回流地过孔？</h4>
            </div>
            <div class="lab-controls">
              ${a.map((e,a)=>`<button type="button" class="lab-chip ${t===e.cm&&n===e.eq&&Math.abs(r-e.esd)<.05&&i===e.via?`active`:``}" data-pre="${a}">${e.label}</button>`).join(``)}
            </div>
          </div>

          <div class="nlab-si-grid">
            <div class="nlab-si-controls">
              <label>
                <span>CPU 到母座 PCB 走线长度 <strong>${t} cm</strong>（基频 5GHz 损 ~${s.toFixed(1)} dB）</span>
                <input type="range" id="si-cm" min="4" max="22" step="1" value="${t}" />
              </label>
              <label>
                <span>UT11/UT12 ReDriver CTLE 均衡补偿 <strong>+${n} dB</strong>（Pin-Strapping 电阻设定）</span>
                <input type="range" id="si-eq" min="0" max="12" step="1" value="${n}" />
              </label>
              <label>
                <span>入口 ESD（DT28/D1）单线结电容 <strong>${r.toFixed(1)} pF</strong>（越低越不短路 5GHz）</span>
                <input type="range" id="si-esd" min="0.2" max="4.0" step="0.1" value="${r}" />
              </label>
              <label class="nlab-check-row">
                <input type="checkbox" id="si-via" ${i?`checked`:``} />
                <span>差分换层过孔旁布设 <strong>伴生回流地过孔</strong>（短接上下地平面，否则 +4.2dB 反射振铃）</span>
              </label>
            </div>

            <div class="nlab-eye-box">
              <div class="nlab-eye-head">
                <span>5 GHz 仿真眼图（目标通道残损 ≤ 8.5 dB）</span>
                <strong style="color:${_}">${Math.round(p*100)}% 张开</strong>
              </div>
              <svg viewBox="0 0 360 156" width="100%" style="height:auto;display:block;border-radius:8px;background:var(--surface);border:1px solid var(--line-soft)" role="img" aria-label="10Gbps USB 3.2 仿真眼图">
                <line x1="0" y1="78" x2="360" y2="78" stroke="var(--line)" stroke-dasharray="4 3"/>
                <line x1="${360/2}" y1="10" x2="${360/2}" y2="146" stroke="var(--line)" stroke-dasharray="4 3"/>
                <!-- Receiver mask hexagon -->
                <polygon points="${360/2-42},78 ${360/2-22},56 202,56 222,78 202,100 ${360/2-22},100" fill="rgba(234,67,53,0.12)" stroke="rgba(234,67,53,0.55)" stroke-dasharray="3 2"/>
                ${x}
                <text x="10" y="18" fill="var(--muted)" font-size="9.5" font-family="ui-monospace, monospace">净残损: ${d.toFixed(1)} dB</text>
                <text x="350" y="18" text-anchor="end" fill="${_}" font-size="9.5" font-weight="700" font-family="ui-monospace, monospace">余量: ${f>=0?`+`:``}${f.toFixed(1)} dB</text>
                <text x="${360/2}" y="148" text-anchor="middle" fill="var(--subtle)" font-size="9" font-family="ui-monospace, monospace">红框 = 接收端最小眼图模板 (RX Mask)</text>
              </svg>
              <div class="nlab-status-bar tone-${h}" style="margin:10px 0 0;padding:8px 11px">
                <span class="nlab-status-pill">${h===`ok`?`PASS`:h===`warn`?`MARGINAL`:`FAIL`}</span>
                <p style="font-size:12.2px">${g}</p>
              </div>
            </div>
          </div>
        </div>
      `,e.querySelectorAll(`[data-pre]`).forEach(e=>{e.addEventListener(`click`,()=>{let s=a[Number(e.dataset.pre)];t=s.cm,n=s.eq,r=s.esd,i=s.via,o()})}),e.querySelector(`#si-cm`)?.addEventListener(`input`,e=>{t=Number(e.target.value),o()}),e.querySelector(`#si-eq`)?.addEventListener(`input`,e=>{n=Number(e.target.value),o()}),e.querySelector(`#si-esd`)?.addEventListener(`input`,e=>{r=Number(e.target.value),o()}),e.querySelector(`#si-via`)?.addEventListener(`change`,e=>{i=e.target.checked,o()})};o()}var r={id:`root`,shortLabel:`LA-L978P 整板芯片`,label:`Compal IH50A LA-L978P Rev 1A 全板实拍芯片图谱`,tag:`MOTHERBOARD ATLAS`,metric:`4 大域 · 12 处实拍丝印`,group:`root`,marking:`IH50A LA-L978P Rev: 1A · 2023-02-18 · VENDOR: Chuan Yi · P&Q CM-4 94V-0 (2319-1) · Pb-free / HF`,role:`全一电子代工的 8–10 层无卤素阻燃 FR-4 游戏本主板，把 19.5V/230W 输入、Intel 12 代标压 CPU、RTX 独显、40Gbps 雷电 4、双 10Gbps USB-A、独显直连 MUX 与低噪模拟音频整合在 T 形窄板内。`,design:`点击任意一级域或叶子芯片，查看本机实拍微距读出的准确丝印、工作原理与对应的 PCB 布局规则。`,children:[{id:`pwr`,shortLabel:`供电树与多相 VRM`,label:`1. 供电功率树与多相数字 VRM`,tag:`POWER DOMAIN`,metric:`19.5V → 0.8V/100A+`,group:`pwr`,marking:`PJP101 · PQB11–14 · R005 · RT3624BE · BQ24800 · uS5651A`,role:`涵盖适配器输入保护、CPU 多相 IMVP9.1 供电、GPU 核心供电遥测，以及远端电池充放电与混合功率补电（Hybrid Power Boost）。`,design:`输入 MOS 群紧贴后置 DC 口就近喂给中央 CPU/GPU；电池充电管理紧贴最前排 AP21D8M 电池座，压缩高频开关回路面积。`,children:[{id:`pwr-in`,shortLabel:`PQB11–14 + R005`,label:`输入隔离保护 MOS 群与 5mΩ 检流电阻`,tag:`INPUT STAGE`,metric:`P21N03R / 805N03`,group:`pwr`,marking:`PQB11/13: P21N03R (EOH3209)；PQB12/14: 805N03；PQ209/204: 6403；PRB42: R005 (5mΩ)`,role:`两级背靠背 N-MOS 隔离防止电池与适配器互灌或反接，串联 R005（5mΩ）向 BQ24800 实时汇报总输入电流。`,design:`距 DC 座仅约 15mm，进板后直接经多颗过孔灌入内层 +19VB 大铜皮，最大限度压低 10–12A 输入压降。`},{id:`pwr-cpu`,shortLabel:`RT3624BE (IMVP9.1)`,label:`PUZ01 · Richtek RT3624BE CPU 核心数字 PWM`,tag:`CPU VRM`,metric:`双通道 · G-NAVP`,group:`pwr`,marking:`实拍清晰可读：RT3624BE / GQW / 9JM3K（正面紧邻 CPU 多相合金电感列）`,role:`符合 Intel IMVP9.1 规范的双通道同步降压主控，分别调配 CPU Core 与核显 AXG 的多相 DrMOS 开关频率、相数动态切相与 SVID 调压。`,design:`紧邻左侧一排合金电感、DrMOS 与 25V 固态电容，配合 CPU 背面 PCZ204 窗内数十颗贴芯 0201 MLCC 压平瞬态跌落。`},{id:`pwr-gpu`,shortLabel:`uS5651A + PCV 电容排`,label:`UV20 · uPI uS5651A 电源遥测与三级 GPU 退耦`,tag:`GPU PDN`,metric:`330µF 钽 + 0201 阵`,group:`pwr`,marking:`UV20 实拍丝印：GS5651A / BGH234；背面整排 PCV136–430 (330µF) + PCV138 (560µF) + 4R7 电阻`,role:`实时监测 GPU 各路供电电压与电流遥测数据以执行 NVIDIA Dynamic Boost / 功耗墙限制；多层电容协同吸收百安培纳秒级负载阶跃。`,design:`构成典型的“外围大容聚合物钽电容 + 贴芯 0201 MLCC”频域接力退耦架构。`},{id:`pwr-chg`,shortLabel:`BQ24800 + PRB1 (10mΩ)`,label:`远端电池充放电区与 ADAPDET 接收级`,tag:`CHARGER`,metric:`812N03 + 10mΩ`,group:`pwr`,marking:`PQB2/PQB15: 812N03 (BPA1538)；PRB1: 010 (10mΩ 电池检流)；PQB22/25: 7NW / 8N 2`,role:`完成 4 芯 AP21D8M 电池的恒流/恒压充电控制与峰值补电；PQB23（2N7002KW）接收跨板 ADAPDET 决定是否放行 ACDET。`,design:`紧靠前排电池接口布局，用内层细线接收后置 DC 座的微安级检测信号。`}]},{id:`hs`,shortLabel:`高速接口与重定时`,label:`2. 高速串行接口：40Gbps 雷电 4 & 10Gbps USB`,tag:`HIGH-SPEED SERDES`,metric:`5 GHz – 20 GHz`,group:`hs`,marking:`Intel JHL8040R · Realtek RTS5452H · UT11/UT12 (1002) · DT28/D1`,role:`负责 Type-C 40Gbps 雷电 4/USB4、USB-PD 协议协商与左侧双口 10Gbps USB 3.2 Gen 2 信号完整性补偿。`,design:`全板电磁规范最苛刻的区域：严格 85Ω/90Ω 控阻、0201 AC 耦合电容、伴生回流地孔与 <0.5pF 超低容 ESD。`,children:[{id:`hs-tb4`,shortLabel:`Intel JHL8040R + YT1`,label:`UT2 · Intel Burnside Bridge 雷电 4 Retimer`,tag:`40GBPS RETIMER`,metric:`6×6mm · 0.75W`,group:`hs`,marking:`实拍清晰可读：Intel / SZ485TU4 / JHL8040R，右侧紧配独立晶振 YT1`,role:`不同于纯模拟放大的 ReDriver，Retimer 内置 CDR（时钟数据恢复）与本地晶振 YT1，能彻底清除 40Gbps 链路积累的随机抖动并重构干净码流。`,design:`紧贴后置 Type-C 口 JUSBC1 布置，上方肉眼可见精细蛇形等长与成对过孔。`},{id:`hs-pd`,shortLabel:`Realtek RTS5452H`,label:`UT15 · Type-C PD 协议与正反插切换控制器`,tag:`USB-C PD`,metric:`CC / BMC / SBU`,group:`hs`,marking:`实拍可见 Realtek 螃蟹标 + 5452H + 紫色出厂校准点，背面配 DT2–13 / LT5–6 防护群`,role:`处理 Type-C CC1/CC2 握手、USB-PD 供电档位协商、VCONN 供电、正反插极性翻转与 DisplayPort Alt-Mode SBU 通道切换。`,design:`入口背面密布 DT2/4/5/7/10/12/13 ESD 阵列与 LT5/6 共模位，防止热插拔静电直击 PD 芯片与雷电 Retimer。`},{id:`hs-usb`,shortLabel:`UT11/UT12 (1002) + ESD`,label:`左侧双口 10Gbps USB 3.2 Gen 2 ReDriver`,tag:`10GBPS REDRIVER`,metric:`90Ω + 0201 AC`,group:`hs`,marking:`实拍 UT11 丝印 ...1002 / B22RE（PI3EQX1002 / TUSB1002 系二供），配 DT28/D1 与 LT7/LT8`,role:`补偿 CPU 到左翼母座十几厘米 FR-4 走线的 5GHz 高频衰减（CTLE 线性均衡），通过底部 0201 电阻阵设定增益。`,design:`图 2 完美呈现 0201 串联隔直电容、45° 90Ω 差分对、换层伴生回流地过孔与入口 <0.5pF ESD。`}]},{id:`av`,shortLabel:`显示切换与音频岛`,label:`3. 独显直连 MUX 与低噪模拟音频子系统`,tag:`DISPLAY & AUDIO`,metric:`8.1Gbps DP + AGND`,group:`av`,marking:`UV54 Parade PS8461E · UA1 Realtek ALC287 · LA1–LA11`,role:`同时承载两条高敏感度链路：8.1Gbps HBR3 独显直连显示切换，以及微伏级信噪比敏感的模拟音频编解码。`,design:`数字高速区与模拟音频区紧邻却严格物理隔离，靠磁珠阵列与分割地沟防串扰。`,children:[{id:`av-mux`,shortLabel:`Parade PS8461E (MUX)`,label:`UV54 · 谱瑞 8.1Gbps DisplayPort 2:1 MUX / Retimer`,tag:`MUX SWITCH`,metric:`独显直连核心`,group:`av`,marking:`实拍长条形大封装可见 Parade 标志 + PS8461E A2，位于 GPU 旁与音频区之间`,role:`实现游戏本“独显直连（MUX Switch）”：在核显输出与 RTX 独显输出两路 DisplayPort 1.4 信号之间硬件切换，同时提供 LTTPR 抖动清理。`,design:`必须紧靠 GPU 输出端缩短 8.1Gbps 通道长度，降低高刷屏（144/165Hz）闪烁与黑屏风险。`},{id:`av-audio`,shortLabel:`Realtek ALC287 + 磁珠`,label:`UA1 · 高清音频 Codec 与模拟地隔离岛`,tag:`AUDIO ISLAND`,metric:`LA1–LA11 磁珠`,group:`av`,marking:`实拍清晰可见 Realtek 螃蟹标 + ALC287 / N5AY9N1 / GM27A2，周边绕布 LA1/4/5/9/10/11`,role:`将 CPU 的 HD Audio 数字流解码为左右声道模拟信号，驱动扬声器与 3.5mm 耳机孔（经副板）。`,design:`布置在主板最远离 CPU/GPU VRM 噪声的边角，并通过磁珠与独立模拟地割槽滤除高频电源底噪。`}]},{id:`ctrl`,shortLabel:`EC、无线与结构散热`,label:`4. 嵌入式控制、存储/无线与板级制造标识`,tag:`SYSTEM & FAB`,metric:`ENE EC · Chuan Yi`,group:`ctrl`,marking:`ENE EC · Killer 1650i · Dual M.2 · SUNON 7.2W + FCN 12W`,role:`统筹整机从 S5 待机到 S0 开机的每一步供电使能、键盘与风扇 PWM 闭环、高速无线/NVMe 扩展以及工厂自动化测试。`,design:`低速控制中枢放在发热量最低的左翼，两只高风压离心扇则左右夹持 CPU/GPU 热管模组。`,children:[{id:`ctrl-ec`,shortLabel:`ENE EC + Killer 1650i`,label:`左翼控制核心（ENE 嵌入式控制器 + 无线/NVMe）`,tag:`CONTROL HUB`,metric:`时序 + EC_USB_EN`,group:`ctrl`,marking:`左翼大尺寸 QFP 印有 ENE 标志；上方插槽装 Killer 1650i (AX201 CNVi2)，旁印 M.2 槽 ①/②`,role:`只要插电或有电池，EC 就在 +3VALW 下常驻运行：读 ACOK、响应开机键、按序拉高各路供电 EN（含 EC_USB_EN）、控双风扇转速。`,design:`远离核心热源并紧邻键盘排线与 USB 口，缩短控制总线并保障待机稳定性。`},{id:`ctrl-fab`,shortLabel:`Chuan Yi 94V-0 + ICT`,label:`主板制造身份印记与双风扇风道规格`,tag:`PCB FAB & COOLING`,metric:`2319-1 · 19.2W 双扇`,group:`ctrl`,marking:`VENDOR: Chuan Yi · P&Q CM-4 94V-0 E162264 · 2319-1 · Pb-free / HF；风扇 SUNON 12V 7.2W + FCN 12V 12W`,role:`UL 编号 E162264 94V-0 标明最高阻燃等级，HF 为无卤素环保基材；白色大圆靶与密布锡点供 SMT 视觉对位与 ICT 针床测试。`,design:`双 12V 离心扇合计近 20W 额定风道功率（GPU 侧 FCN 达 12W），配合四向出风压制百瓦双烤发热。`}]}]};function i(e,t=new Map,n=new Map){return t.set(e.id,e),(e.children||[]).forEach(r=>{n.set(r.id,e.id),i(r,t,n)}),{map:t,parent:n}}function a(e){let{map:t,parent:n}=i(r),a=new Set([`root`,`pwr`,`hs`,`av`,`ctrl`]),o=`root`,s=`all`,c=e=>{let t=new Set([e]),r=n.get(e);for(;r;)t.add(r),r=n.get(r);return t},l=()=>{let n=c(o),i=t.get(o)||r,u=e=>s===`all`||e.group===`root`||e.group===s,d=[],f=[12,206,424],p=[166,188,250],m=0;function h(e,t,n){if(!u(e))return null;let r=a.has(e.id)&&e.children?e.children.map(e=>h(e,t+1,void 0)).filter(e=>!!e):[],i=r.length===0?18+m++*48:(r[0].y+r[r.length-1].y)/2,o={node:e,depth:t,x:f[Math.min(t,2)],y:i,parent:n};return r.forEach(e=>{e.parent=o}),d.push(o),o}h(r,0);let g=Math.max(200,34+m*48),_={root:{stroke:`#4285f4`,fill:`rgba(66,133,244,0.12)`,pill:`#4285f4`},pwr:{stroke:`#e37400`,fill:`rgba(242,153,0,0.11)`,pill:`#e37400`},hs:{stroke:`#1a73e8`,fill:`rgba(26,115,232,0.11)`,pill:`#1a73e8`},av:{stroke:`#9334e6`,fill:`rgba(147,52,230,0.11)`,pill:`#9334e6`},ctrl:{stroke:`#188038`,fill:`rgba(24,128,56,0.11)`,pill:`#188038`}},v=d.filter(e=>e.parent).map(e=>{let t=e.parent,r=t.x+p[Math.min(t.depth,2)],i=t.y+40/2,a=e.x,o=e.y+40/2,s=(r+a)/2,c=n.has(e.node.id)&&n.has(t.node.id);return`<path d="M ${r} ${i} C ${s} ${i}, ${s} ${o}, ${a} ${o}" fill="none" stroke="${c?_[e.node.group].stroke:`var(--line)`}" stroke-width="${c?`2.3`:`1.25`}" stroke-opacity="${c?`0.95`:`0.72`}"/>`}).join(``),y=d.map(e=>{let t=p[Math.min(e.depth,2)],r=_[e.node.group],i=e.node.id===o,s=n.has(e.node.id),c=!e.node.children||e.node.children.length===0,l=a.has(e.node.id);return`
            <g data-si-sel="${e.node.id}" style="cursor:pointer">
              <rect x="${e.x}" y="${e.y}" width="${t}" height="40" rx="${c?20:10}" fill="${i?r.fill:`var(--bg)`}" stroke="${i||s?r.stroke:`var(--line)`}" stroke-width="${i?`2.3`:s?`1.7`:`1.1`}"/>
              <circle cx="${e.x+13}" cy="${e.y+40/2}" r="${c?3.6:4.4}" fill="${r.pill}"/>
              <text x="${e.x+24}" y="${e.y+17}" fill="var(--ink)" font-size="11.2" font-weight="${i?`700`:`600`}" font-family="'Noto Sans SC', sans-serif">${e.node.shortLabel}</text>
              <text x="${e.x+24}" y="${e.y+31}" fill="var(--muted)" font-size="9.3" font-family="ui-monospace, monospace">${e.node.metric}</text>
              ${c?``:`<g data-si-tog="${e.node.id}">
                       <circle cx="${e.x+t-13}" cy="${e.y+40/2}" r="8" fill="var(--surface)" stroke="${i||s?r.stroke:`var(--line)`}" stroke-width="1"/>
                       <text x="${e.x+t-13}" y="${e.y+40/2+3.5}" text-anchor="middle" fill="var(--ink)" font-size="11" font-family="ui-monospace, monospace" font-weight="700">${l?`−`:`+`}</text>
                     </g>`}
            </g>
          `}).join(``);e.innerHTML=`
        <div class="lab-card nlab-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">BOARD SILICON ATLAS TREE · LA-L978P 实拍芯片子系统树状图</span>
              <h4>把这块主板上拍清的 11 组实板芯片按四大功能域归位（点击查看微距丝印与电路设计）</h4>
            </div>
            <div class="lab-controls">
              <button type="button" class="lab-chip ${s===`all`?`active`:``}" data-sf="all">全部 4 域</button>
              <button type="button" class="lab-chip ${s===`pwr`?`active`:``}" data-sf="pwr">供电与 VRM</button>
              <button type="button" class="lab-chip ${s===`hs`?`active`:``}" data-sf="hs">雷电4 &amp; USB</button>
              <button type="button" class="lab-chip ${s===`av`?`active`:``}" data-sf="av">MUX &amp; 音频</button>
              <button type="button" class="lab-chip ${s===`ctrl`?`active`:``}" data-sf="ctrl">EC &amp; 制造</button>
            </div>
          </div>

          <div class="nlab-tree-stack">
            <div class="rlab-canvas">
              <div style="min-width:600px">
                <svg viewBox="0 0 688 ${g}" width="100%" style="height:auto;display:block" role="img" aria-label="LA-L978P 全板芯片图谱树状图">
                  ${v}
                  ${y}
                </svg>
              </div>
            </div>
            <aside class="rlab-inspector" aria-live="polite">
              <div class="rlab-ins-top">
                <span class="nlab-tag group-root">${i.tag}</span>
                <span class="rlab-metric">${i.metric}</span>
              </div>
              <h5>${i.label}</h5>
              <div class="nlab-ins-cols">
                <div class="rlab-block">
                  <strong>实拍丝印与板面位置</strong>
                  <p>${i.marking}</p>
                </div>
                <div class="rlab-block">
                  <strong>硬件功能原理</strong>
                  <p>${i.role}</p>
                </div>
                <div class="rlab-block is-fix">
                  <strong>PCB 布局工程逻辑</strong>
                  <p>${i.design}</p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      `,e.querySelectorAll(`[data-sf]`).forEach(e=>{e.addEventListener(`click`,()=>{s=e.dataset.sf,o=s===`all`?`root`:s,a.add(`root`),s!==`all`&&a.add(s),l()})}),e.querySelectorAll(`[data-si-tog]`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation();let n=e.dataset.siTog;a.has(n)?a.delete(n):a.add(n),l()})}),e.querySelectorAll(`[data-si-sel]`).forEach(e=>{e.addEventListener(`click`,()=>{o=e.dataset.siSel,l()})})};l()}function o(e){let t=[{num:`01`,state:`G3 → S5`,title:`DC 接入与 ADAPDET 鉴权`,chips:`PJP101 · PQB23 · BQ24800 · PQB11–14`,rails:`19.5V → ACDET(2.5V) → ACOK → +19VB(B+)`,detail:`适配器完全插到底拉低 ADAPDET，关断 PQB23，放行 BQ24800 的 ACDET 窗口；随后电荷泵输出 ~25V ACDRV 导通背靠背隔离管 PQB11–14，将公共点 +19VB 铺满全板 L4 电源层。`,check:`无待机首先测 R005 两端是否出 19.5V，其次测 BQ24800 的 REGN(6V) 与 ACDET(2.4–2.6V)。`},{num:`02`,state:`S5 待机`,title:`常供 +3VALW / +5VALW 起振`,chips:`系统 3V/5V Buck · ENE EC`,rails:`+19VB → +3VALW / +5VALW / +5VALW2`,detail:`公共点建立后，两路常供同步降压芯片立刻输出 3.3V 与 5V 待机电源。+3VALW 喂给左翼的 ENE EC 控制器和 BIOS SPI Flash，此时 EC 开始工作并轮询开机键与 ACOK 状态。`,check:`USB 常供开关（UT4 / 副板 U10）的输入端 +5VALW 就在这一阶段就绪；待机电流异常偏高往往卡在此步。`},{num:`03`,state:`触发开机`,title:`按键唤醒与 EC 释放使能`,chips:`ENE EC · PCH 电源管理`,rails:`ON/OFFBTN# → PBTN_OUT# → SLP_S4#/S3# → SUSP#`,detail:`按下键盘电源键拉低触发脚，EC 确认无过温/欠压异常后向芯片组发唤醒信号；芯片组依次拉高 SLP_S5#、SLP_S4#、SLP_S3#，EC 据此释放 SUSP# 与 EC_USB_EN（开启 USB 5V 开关）。`,check:`若按键无反应，优先查 EC 供电 +3VALW、晶振与复位，以及键盘排线开机脚是否拉低。`},{num:`04`,state:`S3 → S0`,title:`内存与外围二级电源建立`,chips:`DDR5 PMIC · 1.8V / 1.05V Buck`,rails:`+5VS / +3VS / +1.8VS / +1.05V_IN / DDR5 5V`,detail:`受 SUSP# 控制，所有仅在开机态工作的负载开关与二级 Buck 依次起振：DDR5 内存条自带板载 PMIC（只需主板供 5V 即可在内存条本地生成 VDD/VDDQ/VPP），同时向芯片组供给 1.8V 与 1.05V。`,check:`二级电源对地短路会触发电流保护掉电（俗称“触发即保护/闪灯灭”）。`},{num:`05`,state:`核心升压`,title:`CPU & GPU 多相大电流 VRM 启动`,chips:`PUZ01 RT3624BE · GPU VRM · UV20 uS5651A`,rails:`VCC_CORE(0.8–1.3V) · VCC_GT · NVVDD · FBVDDQ`,detail:`所有辅助电源发出 PG（Power Good）后，Richtek RT3624BE 响应 CPU 的 SVID 总线指令升起多相核心电压；GPU 供电同步上线并由 uS5651A 向显卡核心汇报各相电压电流遥测。`,check:`此阶段电流跃升至数十安培，CPU/GPU 背面贴芯 0201 MLCC 与 PCV136–430 聚合物电容全力稳压。`},{num:`06`,state:`复位释放`,title:`时钟起振、PG 汇聚与 PLT_RST#`,chips:`24MHz/38.4MHz 晶振 · CPU / PCH`,rails:`VR_READY → ALL_SYS_PWRGD → PLT_RST# (3.3V)`,detail:`所有电源轨稳定并拉高 ALL_SYS_PWRGD，平台时钟起振后延迟数十毫秒释放全局平台复位信号 PLT_RST#，CPU 正式从 SPI Flash 读取首条 UEFI/BIOS 指令。`,check:`如果能卡在 0x7B 蓝屏，说明第 01–06 步硬件上电与 POST 自检已经 100% 全部通关。`},{num:`07`,state:`外设枚举`,title:`高速链路训练与独显直连点亮`,chips:`PS8461E · JHL8040R · RTS5452H · UT11/UT12 · ALC287`,rails:`eDP 8.1Gbps · TB4 40Gbps · USB 10Gbps · PCIe 4.0`,detail:`UEFI 阶段初始化 Parade PS8461E 选通 eDP 内屏通道，随后操作系统接管驱动：PCIe 4.0 枚举双 NVMe 与 RTX 独显，JHL8040R 与 UT11/UT12 完成高速均衡链路训练，Realtek ALC287 上线出声。`,check:`若系统可进桌面唯独单口高速掉速或无显示，问题高度收敛在对应接口 Retimer/ReDriver 或 MUX 局部。`}],n=0,r=()=>{let i=t[n];e.innerHTML=`
        <div class="lab-card nlab-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">POWER-ON SEQUENCING FLOW · 笔记本 7 阶段上电时序流程图</span>
              <h4>从插入 19.5V 电源到点亮屏幕：LA-L978P 上电状态机如何逐级解锁</h4>
            </div>
          </div>

          <div class="nlab-seq-bar">
            ${t.map((e,t)=>`
                  <button type="button" class="nlab-seq-btn ${n===t?`active`:``}" data-s="${t}">
                    <span>${e.num} · ${e.state}</span>
                    <strong>${e.title}</strong>
                  </button>
                `).join(``)}
          </div>

          <div class="rlab-pipe-detail" aria-live="polite">
            <div class="rlab-pipe-meta">
              <code>STAGE ${i.num} (${i.state}) · ${i.title}</code>
              <span>${i.chips}</span>
            </div>
            <div class="nlab-rail-pill">${i.rails}</div>
            <p class="rlab-pipe-summary">${i.detail}</p>
            <div class="rlab-block is-fix" style="margin-top:8px">
              <strong>板级检修抓手</strong>
              <p>${i.check}</p>
            </div>
          </div>
        </div>
      `,e.querySelectorAll(`[data-s]`).forEach(e=>{e.addEventListener(`click`,()=>{n=Number(e.dataset.s),r()})})};r()}function s(e){let t=`all`,n={all:{title:`三级频率接力：把 10kHz → 500MHz 的 PDN 阻抗全程压在 1–2mΩ 目标线以下`,freq:`全频段协同 (10 kHz – 500 MHz)`,parts:`正面 25V 固态电容 + 背面 PCV136–430 (330µF 聚合物钽) + 镂空窗 0201 MLCC 阵 + 芯片封装电容`,why:`任何真实电容都带寄生串联电感（ESL），超过自谐振频率（SRF）后就会变成电感失去滤波能力。因此大电容只管低频储水，小封装贴芯 0201 MLCC 靠极小 ESL 接管几十至上百 MHz 瞬态电流尖峰。`},bulk:{title:`第一级（低频储能）：正面固态电容 & 背面 330µF/560µF 聚合物钽电容排`,freq:`10 kHz – 1 MHz（VRM 环路响应衔接区）`,parts:`正面 68µF/33µF 25V 固态铝电容；图 5 GPU 背面整排 PCV136/137/139/430/429 (330µF) 与 PCV138 (560µF)`,why:`当 GPU 在几微秒内从 5W 突然飙升到 100W 时，VRM 开关电感来不及瞬间拉高电流，靠这排超低 ESR（仅几毫欧）聚合物钽电容率先顶住毫秒/微秒级大电流缺口。`},mid:{title:`第二级（中高频贴芯）：散热背板镂空窗内数十颗 0201 / 0402 MLCC`,freq:`1 MHz – 80 MHz（纳秒级开关同步脉冲区）`,parts:`图 4/图 5 CPU（PCZ204）与 GPU 金属背板中央镂空窗内密密麻麻的陶瓷电容阵（0.1µF / 1µF / 10µF 混配）`,why:`之所以宁可给金属散热背板开窗也要把它们焊在芯片正背面，是为了通过垂直过孔直通 BGA 焊球——把走线寄生电感压到 < 0.3 nH，否则哪怕多绕 1cm 走线，高频阻抗立刻超标数倍。`},die:{title:`第三级（超高速芯片级）：封装基板电容（DSC/LSC）与硅片片上 MIM 电容`,freq:`80 MHz – GHz+（CPU/GPU 时钟边沿翻转区）`,parts:`焊在 CPU/GPU 绿色封装基板正面的微型陶瓷电容 + 晶圆内部集成电容`,why:`超过 100MHz 后连穿过 1.2mm 主板厚度的过孔电感都嫌太大，纳秒以下边沿电流只能由芯片封装内部和片上电容就地消化。`}},r=()=>{let i=n[t],a=e=>t===`all`||t===e?`1`:`0.22`,o=e=>t===e?`3.2`:`2.2`;e.innerHTML=`
        <div class="lab-card nlab-card">
          <div class="lab-head">
            <div>
              <span class="lab-kicker">PDN DECOUPLING PYRAMID · 百安培 CPU/GPU 多级退耦阻抗曲线</span>
              <h4>为什么 GPU 背面既要贴整排 330µF 钽电容，又要在散热背板中间开窗塞满 0201 小电容？</h4>
            </div>
            <div class="lab-controls">
              <button type="button" class="lab-chip ${t===`all`?`active`:``}" data-t="all">全频段合成</button>
              <button type="button" class="lab-chip ${t===`bulk`?`active`:``}" data-t="bulk">330µF 聚合物钽排</button>
              <button type="button" class="lab-chip ${t===`mid`?`active`:``}" data-t="mid">镂空窗 0201 MLCC</button>
              <button type="button" class="lab-chip ${t===`die`?`active`:``}" data-t="die">封装/片上电容</button>
            </div>
          </div>

          <div class="rlab-canvas">
            <div style="min-width:560px">
              <svg viewBox="0 0 700 220" width="100%" style="height:auto;display:block" role="img" aria-label="PDN 多级退耦对数阻抗频响示意图">
                <!-- Axes -->
                <line x1="56" y1="22" x2="56" y2="180" stroke="var(--line)" stroke-width="1.2"/>
                <line x1="56" y1="180" x2="674" y2="180" stroke="var(--line)" stroke-width="1.2"/>

                <!-- Target impedance horizontal dashed line -->
                <line x1="56" y1="128" x2="674" y2="128" stroke="#d93025" stroke-width="1.6" stroke-dasharray="6 4"/>
                <text x="668" y="121" text-anchor="end" fill="#d93025" font-size="10" font-weight="700" font-family="ui-monospace, monospace">目标阻抗红线 Z_target = ΔV / ΔI ≈ 1–2 mΩ</text>

                <!-- Bulk tantalum V-curve (SRF ~500kHz) -->
                <path d="M 62 152 Q 156 172, 210 154 T 330 44" fill="none" stroke="#e37400" stroke-width="${o(`bulk`)}" opacity="${a(`bulk`)}"/>
                <text x="155" y="168" text-anchor="middle" fill="#e37400" font-size="9.8" font-weight="700" font-family="'Noto Sans SC', sans-serif" opacity="${a(`bulk`)}">PCV136–430 钽电容</text>

                <!-- Backside 0201 MLCC V-curve (SRF ~15-30MHz) -->
                <path d="M 210 46 Q 350 176, 404 156 T 540 46" fill="none" stroke="#188038" stroke-width="${o(`mid`)}" opacity="${a(`mid`)}"/>
                <text x="385" y="170" text-anchor="middle" fill="#188038" font-size="9.8" font-weight="700" font-family="'Noto Sans SC', sans-serif" opacity="${a(`mid`)}">背板窗 0201 MLCC 阵</text>

                <!-- Package / On-die V-curve (SRF ~200MHz+) -->
                <path d="M 420 48 Q 555 174, 608 156 T 672 86" fill="none" stroke="#9334e6" stroke-width="${o(`die`)}" opacity="${a(`die`)}"/>
                <text x="586" y="170" text-anchor="middle" fill="#9334e6" font-size="9.8" font-weight="700" font-family="'Noto Sans SC', sans-serif" opacity="${a(`die`)}">封装/片上电容</text>

                <!-- Combined flat envelope -->
                <path d="M 62 146 C 140 156, 220 134, 285 138 C 355 154, 435 134, 495 138 C 560 152, 625 142, 672 136" fill="none" stroke="#1a73e8" stroke-width="3" opacity="${t===`all`?`1`:`0.35`}"/>
                <text x="366" y="114" text-anchor="middle" fill="#1a73e8" font-size="10.5" font-weight="700" font-family="ui-monospace, monospace">多级并联合成 PDN 阻抗曲线（全程贴近/低于目标线）</text>

                <!-- Axis labels -->
                <text x="16" y="106" fill="var(--muted)" font-size="10" font-family="ui-monospace, monospace" transform="rotate(-90 16 106)" text-anchor="middle">PDN 阻抗 Z (log)</text>
                <g fill="var(--muted)" font-size="9.5" font-family="ui-monospace, monospace" text-anchor="middle">
                  <text x="90" y="198">10 kHz</text>
                  <text x="210" y="198">500 kHz</text>
                  <text x="340" y="198">10 MHz</text>
                  <text x="480" y="198">100 MHz</text>
                  <text x="630" y="198">500 MHz+</text>
                </g>
              </svg>
            </div>
          </div>

          <div class="nlab-part-card" aria-live="polite">
            <div class="nlab-part-head">
              <strong>${i.title}</strong>
              <code>${i.freq}</code>
            </div>
            <div class="nlab-part-cols">
              <div>
                <span>对应本机实拍器件</span>
                <p>${i.parts}</p>
              </div>
              <div>
                <span>物理机制</span>
                <p>${i.why}</p>
              </div>
            </div>
          </div>
        </div>
      `,e.querySelectorAll(`[data-t]`).forEach(e=>{e.addEventListener(`click`,()=>{t=e.dataset.t,r()})})};r()}function c(){document.querySelectorAll(`[data-mb-lab]`).forEach(e=>{let r=e.dataset.mbLab;r===`stackup-3d`?t(e):r===`usb-si-lab`?n(e):r===`silicon-tree`?a(e):r===`power-sequence`?o(e):r===`decoupling-pyramid`&&s(e)})}document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,c,{once:!0}):c();