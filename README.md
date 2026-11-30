# 彭震宇 EINOR · 个人作品集网站

纯静态网页，双击 `index.html` 或用任意静态托管（GitHub Pages / Vercel）打开。

## 结构
- `index.html`：主页（中英并排，4 栏网格）
- `work/*.html`：6 个案例详情页（由脚本生成）
- `styles.css`：全站样式，颜色与字体变量在顶部 `:root`
- `script.js`：时间码、滚动进场
- `assets/work/`：作品画面；`assets/resume.pdf`：简历
- `_build/`：案例页生成脚本

## 修改案例页
编辑 `_build/data_1.py`、`_build/data_2.py` 后运行：

```bash
python3 _build/build.py
```

## 本地预览
```bash
python3 -m http.server 8123
# 打开 http://127.0.0.1:8123
```
