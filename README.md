# 彭震宇 EINOR · 个人作品集网站（两个版本）

| 版本 | 入口 | 适合投 |
|---|---|---|
| 吸睛版 Bold | `index.html` | 广告公司、创意机构、导演岗位 |
| 简约版 Minimal | `minimal/index.html` | 大厂、品牌方、视频主管岗位 |

两个版本共用同一份内容和图片，只是外观不同。

## 结构
- `index.html` `styles.css` `script.js`：吸睛版首页
- `work/*.html`：吸睛版二级页面（生成）
- `minimal/index.html` `minimal/minimal.css` `minimal/case.css` `minimal/script.js`：简约版
- `assets/fonts/`：简约版用的开源字体（OFL）
- `minimal/work/*.html`：简约版二级页面（生成）
- `_build/data_*.py`：二级页面的内容（两版共用）
- `assets/`：图片与简历（两版共用）

## 修改二级页面内容
编辑 `_build/data_*.py` 后运行，两个版本会同时更新：

```bash
python3 _build/build.py
```

注意：两个首页（`index.html` 和 `minimal/index.html`）是分别手写的，改首页上的文字或数据时两边都要改。
