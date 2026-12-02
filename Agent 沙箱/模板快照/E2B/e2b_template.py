import os
import time
from datetime import datetime

from e2b import Template, Sandbox, default_build_logger
from e2b.connection_config import ConnectionConfig
from e2b.api.client_sync import get_api_client
from e2b.api.client.api.templates import delete_templates_template_id


# API Key 从环境变量读取
if not os.getenv("E2B_API_KEY"):
    raise RuntimeError("请先设置环境变量 E2B_API_KEY")

# 每次运行创建独立的测试模板
template_name = f"agent-runtime-{datetime.now():%Y%m%d-%H%M%S}"

# True：提交构建后轮询状态；False：同步等待构建完成
BACKGROUND_BUILD = True

# True：示例结束后删除本次模板；默认保留
DELETE_TEMPLATE_AT_END = True


def wait_for_build(build, timeout_seconds=1800):
    """等待异步构建完成，并读取增量日志。"""
    deadline = time.monotonic() + timeout_seconds
    logs_offset = 0

    while time.monotonic() < deadline:
        result = Template.get_build_status(
            build,
            logs_offset=logs_offset,
        )

        logs = result.logs or []
        for log in logs:
            print(log)
        logs_offset += len(logs)

        # 兼容字符串和枚举形式
        status = getattr(result.status, "value", result.status)
        print("Build 状态:", status)

        if status == "ready":
            return result

        if status == "error":
            raise RuntimeError(
                f"构建失败: {getattr(result, 'reason', None)}"
            )

        time.sleep(5)

    # 本地停止等待，不代表取消云端构建
    raise TimeoutError(
        f"等待超时，云端构建可能仍在进行。Build ID: {build.build_id}"
    )


def delete_template(template_id):
    """通过当前 SDK 的底层 API 删除模板。"""
    client = get_api_client(ConnectionConfig())
    response = delete_templates_template_id.sync_detailed(
        template_id,
        client=client,
    )

    if int(response.status_code) != 204:
        raise RuntimeError(
            f"删除失败，HTTP {int(response.status_code)}: "
            f"{response.content.decode('utf-8', errors='replace')}"
        )

    print("Template 已删除:", template_id)


# 1. 定义环境：此时只是本地配置对象
definition = (
    Template()
    .from_template("base")
    .run_cmd(
        "echo 'Hello from my custom template' > /home/user/hello.txt"
    )
)

# 2. 构建并发布版本
build_options = dict(
    name=template_name,
    tags=["v1", "default"],
    cpu_count=2,
    memory_mb=1024,
)

if BACKGROUND_BUILD:
    build = Template.build_in_background(
        definition,
        **build_options,
    )
    print("构建已提交")
    print("Template ID:", build.template_id)
    print("Build ID:", build.build_id)

    wait_for_build(build)
else:
    build = Template.build(
        definition,
        **build_options,
        on_build_logs=default_build_logger(),
    )

print("Template Name:", build.name)
print("Template ID:", build.template_id)
print("Build ID:", build.build_id)

# 3. 查询构建状态
status = Template.get_build_status(build)
print("当前状态:", status.status)

# 4. 发布标签：将 production 和 stable 指向 v1 对应的 Build
published = Template.assign_tags(
    f"{template_name}:v1",
    ["production", "stable"],
)
print("标签发布结果:", published)
print("当前标签:", Template.get_tags(build.template_id))

# 5. 基于明确的 Build 创建沙箱
# 必须带 Template 名称或 ID，不能仅传 build.build_id
build_reference = f"{build.template_id}:{build.build_id}"

with Sandbox.create(template=build_reference, timeout=60) as sandbox:
    print("按 Build 创建的 Sandbox ID:", sandbox.sandbox_id)
    result = sandbox.commands.run("cat /home/user/hello.txt")
    print(result.stdout)

# 退出 with 后，该测试沙箱自动关闭

# 6. 通过发布标签创建沙箱
with Sandbox.create(
    template=f"{template_name}:production",
    timeout=60,
) as sandbox:
    print("按 Tag 创建的 Sandbox ID:", sandbox.sandbox_id)
    result = sandbox.commands.run("cat /home/user/hello.txt")
    print(result.stdout)

# 7. 删除一个标签：不等于删除对应 Build
Template.remove_tags(template_name, ["stable"])
print("删除 stable 后的标签:", Template.get_tags(build.template_id))

# 8. 可选：删除整个模板
# 本示例创建的两个沙箱均已关闭
if DELETE_TEMPLATE_AT_END:
    delete_template(build.template_id)
    print(f"已删除的沙箱模板: {build.template_id}")

else:
    print("已保留模板:", template_name)
    print("固定 Build 引用:", build_reference)
    print("发布标签引用:", f"{template_name}:production")

with Sandbox.create(template=build_reference, timeout=60) as sandbox:
    print("按 Build 创建的 Sandbox ID:", sandbox.sandbox_id)
    result = sandbox.commands.run("cat /home/user/hello.txt")
    print(result.stdout)
