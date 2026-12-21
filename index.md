---
layout: default
title: 腾讯云 Agent Runtime（Agent 沙箱）学习资料
---
<script>
if (/^#(overview|architecture|setup|config|read|faq|tile)$/.test(location.hash)) {
  location.replace('dns.html' + location.search + location.hash)
}
</script>

{% capture readme %}{% include_relative README.md %}{% endcapture %}
{% assign sections = readme | split: '## 内容结构' %}
{% assign lines = sections.last | strip | newline_to_br | split: '<br />' %}
# {{ page.title }}

<div id="沙箱实践指南"></div>
<h2 id="内容结构">沙箱实践</h2>

{% capture catalog -%}
{% for line in lines -%}
  {% assign row = line | strip -%}
  {% unless row contains '|' %}{% break %}{% endunless -%}
  {% if forloop.index <= 2 or row contains '`README.md`' or row contains '`ssh.html`' or row contains '`dns.html`' or row contains '`Agent 沙箱/' %}{{ row }}
{% endif -%}
{% endfor -%}
{% endcapture %}
{{ catalog | strip }}
