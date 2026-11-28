#!/usr/bin/env python3
"""校验海报源文件协议 v2。生成后必跑，不通过就修到通过。

用法：python validate_source.py <源文件.json>
退出码：0 通过；1 有错误；2 文件/JSON 本身不可用。
"""
import json
import sys

W, H = 1080, 608
TEXT_TYPES = {"text", "textbox"}
SHAPE_TYPES = {"rect", "circle", "ellipse", "triangle", "line", "polygon", "image"}
ALLOWED_TYPES = TEXT_TYPES | SHAPE_TYPES


def fail(errs, msg):
    errs.append(msg)


def main():
    if len(sys.argv) < 2:
        print("用法: python validate_source.py <源文件.json>")
        return 2
    path = sys.argv[1]
    try:
        with open(path, encoding="utf-8") as f:
            raw = f.read()
        doc = json.loads(raw)
    except Exception as e:
        print(f"[FATAL] 文件读取或 JSON 解析失败: {e}")
        return 2

    errs, warns = [], []

    # 顶层结构
    if doc.get("app") != "poster-studio":
        fail(errs, "顶层 app 必须是 'poster-studio'")
    if doc.get("version") != 2:
        fail(errs, "顶层 version 必须是 2")
    if not isinstance(doc.get("name"), str) or not doc["name"].strip():
        fail(errs, "顶层 name 必须是非空字符串（作品名）")
    cv = doc.get("canvas") or {}
    if cv.get("width") != W or cv.get("height") != H:
        fail(errs, f"canvas 必须是 {W}x{H}，实际 {cv.get('width')}x{cv.get('height')}")
    fab = doc.get("fabric") or {}
    objs = fab.get("objects")
    if not isinstance(objs, list):
        fail(errs, "fabric.objects 必须是数组")
        objs = []
    if len(objs) == 0:
        fail(errs, "fabric.objects 为空，至少要有背景和主标题")

    # 内嵌图片校验：base64 是正确做法，检查 src 是否合法
    has_image = False
    for i, o in enumerate(objs):
        if isinstance(o, dict) and o.get("type") == "image":
            has_image = True
            src = o.get("src")
            if not isinstance(src, str) or not src.strip():
                fail(errs, f"对象[{i}]（{o.get('name')}）是 image 但缺 src，载入后不显示")
            elif not (src.startswith("data:image/") or src.startswith("http://") or src.startswith("https://")):
                fail(errs, f"对象[{i}]（{o.get('name')}）的 src 不是 data URL / http URL，Fabric 无法载入")

    has_bg = False
    sizes = []
    for i, o in enumerate(objs):
        if not isinstance(o, dict):
            fail(errs, f"对象[{i}] 不是对象")
            continue
        t = o.get("type")
        nm = o.get("name")
        if t not in ALLOWED_TYPES:
            fail(errs, f"对象[{i}] type='{t}' 不被支持")
        if not isinstance(nm, str) or not nm.strip():
            fail(errs, f"对象[{i}] 缺少 name（图层名）")
        left, top = o.get("left"), o.get("top")
        if not isinstance(left, (int, float)) or not isinstance(top, (int, float)):
            fail(errs, f"对象[{i}]（{nm}）缺少数值型 left/top")
        else:
            # 估算对象边界（不同形状取各自尺寸字段）
            if t == "circle":
                rw = rh = 2 * (o.get("radius") or 0)
            elif t == "ellipse":
                rw, rh = 2 * (o.get("rx") or 0), 2 * (o.get("ry") or 0)
            elif t == "line":
                rw = max(o.get("x1", 0), o.get("x2", 0))
                rh = max(o.get("y1", 0), o.get("y2", 0))
            else:
                rw, rh = o.get("width") or 0, o.get("height") or 0
            if left < -2 or top < -2 or left + rw > W + 2 or top + rh > H + 2:
                fail(errs, f"对象[{i}]（{nm}）越出画布: left={left} top={top} w={rw} h={rh}")
            if t == "rect" and left == 0 and top == 0 and rw >= W and rh >= H:
                has_bg = True

        if t in TEXT_TYPES:
            fs = o.get("fontSize")
            if not isinstance(fs, (int, float)):
                fail(errs, f"对象[{i}]（{nm}）文字缺少 fontSize")
            else:
                sizes.append((nm, fs))
            if o.get("fontFamily") and o["fontFamily"] != "Microsoft YaHei":
                warns.append(f"对象[{i}]（{nm}）fontFamily={o['fontFamily']}，建议 Microsoft YaHei")
            is_cjk = any("\u4e00" <= c <= "\u9fff" for c in str(o.get("text", "")))
            if t == "textbox":
                if not isinstance(o.get("width"), (int, float)):
                    fail(errs, f"对象[{i}]（{nm}）textbox 缺少 width")
                if is_cjk and o.get("splitByGrapheme") is not True:
                    fail(errs, f"对象[{i}]（{nm}）含中文但缺 splitByGrapheme:true，保存后换行会丢")
            elif is_cjk and len(str(o.get("text", ""))) > 12:
                warns.append(f"对象[{i}]（{nm}）是 text 且中文较长，建议改 textbox")

    if not has_bg:
        warns.append("没有铺满画布的 rect 背景，建议加一个可编辑背景层")

    # 检查是否有占位式配图（错误做法：rect 命名成"此处放图"）
    for o in objs:
        if isinstance(o, dict) and o.get("type") == "rect":
            nm = str(o.get("name", ""))
            if "放图" in nm or "占位" in nm or "此处放" in nm:
                fail(errs, f"图层「{nm}」是占位色块；配图应由生成端产出并内嵌为 image 对象")

    # 字号层级
    if sizes:
        top_fs = max(fs for _, fs in sizes)
        if top_fs < 48:
            warns.append(f"最大字号 {top_fs} < 48，主标题层级偏弱")
        if len({round(fs) for _, fs in sizes}) < 3:
            warns.append("字号层级少于 3 档，版面可能缺主次")

    print(f"源文件: {path}")
    print(f"画布: {W}x{H} | 对象数: {len(objs)} | 图层: {', '.join(str(o.get('name')) for o in objs[:8] if isinstance(o, dict))}{' ...' if len(objs) > 8 else ''}")
    if warns:
        print(f"\n警告 {len(warns)} 条（不阻断，建议修）:")
        for w in warns:
            print("  - " + w)
    if errs:
        print(f"\n错误 {len(errs)} 条（必须修）:")
        for e in errs:
            print("  × " + e)
        print("\n结果: FAIL")
        return 1
    print("\n结果: PASS — 可载入海报精修工具")
    return 0


if __name__ == "__main__":
    sys.exit(main())
