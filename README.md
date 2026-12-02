# 风储送出斜率交付

风机、共用支路储能及站端表的合成曲线按秒报告。

## 现场资料

- inputs/site.json 是设备能力、场地图和现场登记资料，字段按所在设备的单位读。
- inputs/telemetry.json 是设备观测来件。receivedAt 是网关收件时间，device 标识发送端，type 标识消息，payload 内的 at、readingAt、observedAt、sampleAt 或区间起止是设备观测时间。时间以场景起点起算的秒表示，各资料使用同一时间轴。原样保留补报与重送。

功率正值是向并网点送出，储能负值是吸收。送出曲线点之间按线段解释，时段允许的偏差与变化上限各有字段。共用 F 路计入实际风机以及储能，站表还包含 G 路。received 只记录接受申请，applied/useKw 报当前实际采用的上限，预测值不是实际出力。换向期间不能用下一档额定功率。

## 本地检查

使用 Node.js 22。读取工具会显示资料段、设备和来件数，可传入另一份包含两种 JSON 的目录。

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
node inspect-inputs.mjs
npm test
```

现有测试检查载荷读取、备用目录及坏记录提示。设备动作由本地合成数据和仿真定义。
