"""Run with Python Playwright and Chromium while serving public/ on port 8000."""
import re
import shutil
import sys

from playwright.sync_api import sync_playwright


def check(browser, url, locale, expected):
    page = browser.new_page(locale=locale, viewport={"width": 375, "height": 840})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(5000)
    page.goto(url)
    assert page.locator("html").get_attribute("lang") == expected
    page.wait_for_selector("#progress:enabled")
    if locale in ("zh-CN", "zh-TW"):
        ids = page.locator("#pattern option").evaluate_all("opts => opts.map(o => o.value)")
        assert ids
        for pattern in ids:
            page.select_option("#pattern", pattern)
            page.wait_for_selector("#progress:enabled")
            body = page.inner_text("body")
            assert "undefined" not in body and "NaN" not in body, pattern
            assert not page.locator("#guide a, #guide details").count(), pattern
            assert page.locator("#pattern-notes a:visible").count(), pattern
            assert page.locator("#notes li").count(), pattern
            assert re.search("[一-龥]", page.inner_text("#notes")), pattern
            assert page.evaluate("document.body.scrollWidth") <= 375, pattern
            page.locator("#reset").evaluate("button => button.click()")
            page.locator("#next").evaluate("button => button.click()")
            assert "第" in page.inner_text("#step")
        for query, model in [("胜利 88孔", "VT_88"), ("NF-800P", "YY_78"),
                             ("李寧 76", "LN_76"), ("Li-Ning 76 V2", "LN_76_V2"), ("LN_76_V1", "LN_76"), ("尤尼克斯 72孔", "YY_72")]:
            page.fill("#search", query)
            page.locator("#suggestions [role=option]").first.click()
            assert page.input_value("#pattern") == model, query
        page.select_option("#language", "en")
        page.wait_for_selector("#progress:enabled")
        assert page.input_value("#pattern") == "YY_72"
        page.reload()
        assert page.title() == "Badminton Racket Stringing"
        page.select_option("#language", "auto")
        page.click('a[href="./about.html"]')
        assert page.locator("html").get_attribute("lang") == expected
        assert page.inner_text("h1") in ("关于穿线图", "關於穿線圖")
    assert not errors, errors
    print(locale, expected, "passed")
    page.close()


if __name__ == "__main__":
    address = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000/"
    with sync_playwright() as runner:
        chrome = runner.chromium.launch(executable_path=shutil.which("chromium"))
        for tag, language in [("zh-CN", "zh-Hans"), ("zh-TW", "zh-Hant"),
                              ("zh-HK", "zh-Hant"), ("zh-SG", "zh-Hans"),
                              ("ja-JP", "en"), ("en-US", "en")]:
            check(chrome, address, tag, language)
        chrome.close()
