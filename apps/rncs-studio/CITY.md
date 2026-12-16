# RNCS Studio 城市室内预览

用桌面 Chrome 打开 RNCS-Studio-City.html。在顶部选地点，点击进入，按 W 走到门前，按 E 进楼。靠近居民按 Q 交谈，走到左侧金色标记按 E 取件，再向前到柜台按 E 交付。回到入口按 E 出门，Esc 返回编辑器。升降台在柜台右侧，靠近后按 L。
任务保存在当前浏览器本地。移动文件、切换浏览器或禁止本地存储时可能无法继承。NPC 按固定日程与任务状态回应。
源码补丁以 PR #139 合并后的目录树为基准。运行 node apps/rncs-studio/tests/city-layouts.mjs 检查布局。用 Python Playwright 和 Chrome 跑 python apps/rncs-studio/tests/city.py tmp/city 时，目录中须有构建输出 RNCS-Studio-Assets.html。
