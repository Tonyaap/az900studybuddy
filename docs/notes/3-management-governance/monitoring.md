---
title: Monitoring
order: 4
outline: deep
---

# Monitoring tools in Azure

> **Skills outline:** *Describe monitoring tools in Azure* (Domain 3, Describe Azure management and governance, 30–35%)
> - Describe the purpose of Azure Advisor
> - Describe Azure Service Health
> - Describe Azure Monitor, including Log Analytics, Azure Monitor alerts, and Application Insights

## Azure Advisor

**Azure Advisor** is a "digital cloud assistant". It **analyzes your resource configuration and usage telemetry** and gives **personalized, actionable best-practice recommendations** to optimize your Azure deployments.

- You find it in the **Azure portal**, where the dashboard shows recommendations for all your subscriptions. You can filter by subscription and resource type.
- Each recommendation includes **proposed actions**, often with a quick-fix link.
- You can **postpone** or **dismiss** recommendations that aren't relevant.
- Advisor **recommends**. It **doesn't enforce** anything and doesn't change resources by itself. Enforcement is **Azure Policy**'s job.

### Advisor categories

There are **five** recommendation categories, which match the five pillars of the Azure Well-Architected Framework:

| Category | Goal | Example recommendation |
|---|---|---|
| **Reliability** | Ensure and improve the **continuity** of business-critical apps | Use availability zones, enable VM backup |
| **Security** | Detect threats and vulnerabilities (fed by **Microsoft Defender for Cloud**) | Enable MFA, apply system updates |
| **Performance** | Improve the **speed** of your apps | Upgrade storage tier, adjust the SKU |
| **Cost** | **Optimize and reduce** overall Azure spending | Shut down or resize **underutilized VMs**, buy **reservations** |
| **Operational excellence** | Process and workflow efficiency, resource manageability, deployment best practices | Create Service Health alerts, use deployment best practices |

::: tip Remember
**"R-SPOC"**: **R**eliability, **S**ecurity, **P**erformance, **O**perational excellence, **C**ost.
(Old material calls Reliability "High Availability". The current name is **Reliability**.)
:::

::: warning Correction
Older material lists **four** areas: *high availability, security, performance, costs*. There are **five** categories, and two details differ:
- **High availability** is the old name. The category is now called **Reliability**.
- **Operational excellence** is missing (e.g. "create Service Health alerts", deployment best practices).

The exam can ask "which is **not** an Advisor category?" Think **R-SPOC**: anything else (e.g. *Compliance*, *Scalability*, *Governance*) is **not** a category.
:::

### Advisor score

The **Advisor score** is an overall **percentage**, broken down into one **score per category**, that shows how closely your assessed resources follow Advisor's best practices. **100%** means every assessed resource follows every recommendation. It refreshes **at least daily**, and you can track the trend over time.

::: info Keywords
"**recommendations** to improve cost / security / reliability / performance", "**identify underutilized** resources", "**best practices** for my deployment" → **Azure Advisor**
:::

## Azure Service Health

**Azure Service Health** keeps you informed about the **health of Azure itself** and **your resources**. It combines **three** experiences, from global down to individual resource. Think of it as **zooming in**:

<div class="sb-diagram">
  <div class="box mg"><div class="lbl">🌍 Azure status <small>everyone · all services · all regions · public, no sign-in</small></div>
    <div class="box sub"><div class="lbl">👤 Service Health <small>only the services and regions YOU use · alerts · history</small></div>
      <div class="chips"><span class="chip">⚠️ Service issues</span><span class="chip">🔧 Planned maintenance</span><span class="chip">📢 Health advisories</span><span class="chip">🔒 Security advisories</span></div>
      <div class="box rg" style="margin-top:10px"><div class="lbl">🖥️ Resource Health <small>one specific resource</small></div>
        <div class="chips"><span class="chip">vm-web-01: ✅ Available</span><span class="chip">sql-prod: ⚠️ Degraded</span><span class="chip">"Caused by Azure, or by you?"</span></div>
      </div>
    </div>
  </div>
</div>

The usual one-liner (*"notifies you about Azure service incidents and planned maintenance so you can take action to mitigate downtime"*) describes the **middle** box, Service Health. On the exam, know all three levels.

### Azure status

- A **public**, **global** view of the health of **all Azure services across all Azure regions** (the Azure status page at `azure.status.microsoft`).
- **No sign-in needed**, and **not personalized**.
- Good for **widespread** incidents ("is Azure having a big outage?").

### Service Health

- A **personalized** view, in the portal, of the **Azure services and regions that YOU use**.
- It shows **service issues** (outages), **planned maintenance**, **health advisories** (e.g. a feature being retired, or an action you need to take) and **security advisories**.
- You can set up **Service Health alerts** (with action groups) to be notified by email, SMS, webhook and so on.
- It **keeps the history** of past events, so you can spot trends and download summaries, for example for a post-incident review.

### Resource Health

- Health of **your individual resources**, e.g. **one specific VM** or one database.
- Status values include **Available**, **Unavailable**, **Degraded** and **Unknown**.
- Shows **past and current** availability, and whether a problem was caused by an **Azure platform event** or by **something you did** (e.g. you stopped the VM).

### Azure status vs Service Health vs Resource Health

| | **Azure status** | **Service Health** | **Resource Health** |
|---|---|---|---|
| **Scope** | **All** services, **all** regions (global) | **The services and regions you use** | **Your individual resources** |
| **Personalized?** | No (public page) | **Yes** | **Yes** (per resource) |
| **Shows** | Widespread outages | Service issues, **planned maintenance**, **health advisories**, security advisories | Is **this** VM / app / DB available right now, and was it before? |
| **Alerts?** | No (RSS feed only) | **Yes**, Service Health alerts | **Yes**, Resource Health alerts |
| **Typical question** | "Is there a global Azure outage?" | "Is an Azure incident or **planned maintenance** affecting **my** region and services?" | "Why is **my VM** unavailable? Is it Azure's fault?" |

::: danger EXAM TRAP: Service Health vs Azure Monitor
**Service Health** = problems **on Microsoft's side** (Azure platform incidents and maintenance).
**Azure Monitor** = telemetry **from your own** resources and apps (CPU, logs, response times).
"Notify me when **Azure** has an outage affecting **my** East US services" → **Service Health alert**, not a CPU metric alert.
:::

::: info Keywords
"**planned maintenance**", "**Azure** service **outage** in **my** region", "**health advisories**" → **Service Health** · "**all** regions, **public**" → **Azure status** · "**a specific VM** is unavailable" → **Resource Health**
:::

## Azure Monitor

**Azure Monitor** is the platform for **collecting, analyzing and acting on telemetry** from your **Azure resources and applications**. It also works with **on-premises** and **multicloud** environments (through agents, and through Azure Arc).

### The big picture {#azure-monitor-big-picture}

<div class="sb-diagram">
  <div class="mon3">
    <div class="box"><div class="lbl">📥 Sources</div>
      <div class="chips"><span class="chip">🌐 Apps</span><span class="chip">💻 Guest OS</span><span class="chip">🧱 Azure resources</span><span class="chip">📦 Containers</span><span class="chip">🗂️ Subscription (activity log)</span><span class="chip">🔐 Tenant (Entra ID)</span><span class="chip">🏢 On-prem / other clouds</span></div>
    </div>
    <div class="ca-arrow">➜</div>
    <div class="box sub"><div class="lbl">🗄️ Data platform</div>
      <div class="node" style="margin-bottom:6px">📈 Metrics<small>numbers over time · near real-time · own time-series store</small></div>
      <div class="node">📜 Logs (and traces)<small>stored in a <strong>Log Analytics workspace</strong> · queried with <strong>KQL</strong></small></div>
    </div>
    <div class="ca-arrow">➜</div>
    <div class="box rg"><div class="lbl">🎯 Use it</div>
      <div class="chips"><span class="chip">🔎 Insights: <strong>Application Insights</strong>, VM insights, container insights</span><span class="chip">🧮 Analyze: metrics explorer, <strong>Log Analytics</strong></span><span class="chip">📊 Visualize: dashboards, workbooks, Grafana</span><span class="chip">🚨 Respond: <strong>alerts</strong>, autoscale</span></div>
    </div>
  </div>
</div>

::: warning Correction
You'll often read that Azure Monitor *"aggregates and stores this telemetry in an Azure Log Analytics instance"*. Two fixes:
- It's called a Log Analytics **workspace**, not an "instance".
- Only **logs** (and traces) go there. **Metrics** go to a separate **time-series metrics store**, built for fast, near-real-time numbers. (Prometheus metrics go to an *Azure Monitor workspace*, which is yet another store, queried with PromQL.)

For the exam: **logs → Log Analytics workspace → KQL**. Metrics → **metrics explorer**.
:::

### Metrics and logs

| Data type | What it is | Example |
|---|---|---|
| **Metrics** | **Numeric values over time**, lightweight, **near real-time**. Many come from Azure resources automatically. | CPU %, disk IOPS, request count |
| **Logs** | **Records** of events and traces with rich properties, stored in a **Log Analytics workspace** and queried with **KQL** | Windows event logs, application traces, the activity log, security events |

- The **activity log** records **control-plane events** at subscription level (who created, changed or deleted which resource, and when). It's kept for **90 days** by default, and you can send it to a Log Analytics workspace to keep it longer.
- Azure Monitor gathers data from **applications, operating systems, Azure resources, subscriptions and tenants**, and makes it available through **dashboards, workbooks, queries and alerts**.

### Log Analytics

**Log Analytics** is the **tool in the Azure portal** where you **write and run log queries** against the data Azure Monitor collects (Azure Monitor Logs).

- Queries are written in **Kusto Query Language (KQL)**.
- Use it for simple filtering ("all errors in the last hour") **or** advanced analytics and charts over time.
- Logs live in a **Log Analytics workspace**.

### Alerts and action groups

**Azure Monitor alerts** notify you **when a condition you define is met**.

- An **alert rule** = **what to monitor** (resource) + **signal** + **condition**.
- An **action group** = **who gets notified and what happens**: email, SMS, push, voice, **Azure Functions**, **Logic Apps**, **Automation runbooks**, webhooks, ITSM. Action groups are **reusable** across Azure Monitor, **Service Health** and **Azure Advisor**.

<div class="sb-diagram">
  <div class="flow flow3"><div class="node">📈 Signal<small>metric, log query, activity log event</small></div><div class="arrow">condition met? (e.g. CPU &gt; 80% for 5 min)</div><div class="node bad">🚨 Alert fires<small>visible in the portal</small></div><div class="arrow">action group</div><div class="node ok">📧 Email · 📱 SMS/push · ☎️ voice<small>⚙️ Logic App · Function · runbook · webhook</small></div></div>
  <div class="note"><strong>Alert rule</strong> = target resource + signal + condition. <strong>Action group</strong> = who is told and what runs automatically. In short, you can <em>"view alerts in the portal, send notifications, or initiate automated responses"</em>.</div>
</div>

The alert types Microsoft documents, with what triggers each one:

| Alert type | Based on | Example |
|---|---|---|
| **Metric alert** | A metric crossing a threshold (**static**, or **dynamic** = machine learning picks the threshold) | CPU **> 80%** for 5 minutes on a VM |
| **Log search alert** | A **Log Analytics (KQL)** query run on a schedule | More than 10 "HTTP 500" errors in the logs within 15 minutes |
| **Activity log alert** | A new **activity log** event | Someone **deleted** a VM in the production resource group |
| ↳ **Service Health alert** | *A type of activity log alert*: an Azure **service issue**, **planned maintenance** or advisory for your services/regions | Azure posts an incident for West Europe Storage |
| ↳ **Resource Health alert** | *A type of activity log alert*: **your resource's** health changes | vm-web-01 becomes **Unavailable** |
| **Smart detection** | **Application Insights** machine learning learns the app's normal behaviour (about **24 hours**) and alerts on anomalies. **No threshold to set**. | Abnormal rise in **failed requests** |
| **Prometheus alert** | **Prometheus** metrics (containers / Kubernetes), written in **PromQL** | A Kubernetes pod keeps restarting |

::: info Keywords
"**proactive**", "detect issues **before** they become critical", "**any metric or log** source" → **Azure Monitor alerts** · "who is notified / what runs" → **action group** · "abnormal rise in failures, **no threshold**" → **smart detection**
:::

### Application Insights

**Application Insights** is a feature of **Azure Monitor** for **application performance monitoring (APM)** of **web applications**, whether they run **in Azure, on-premises or in another cloud**.

- You enable it by adding the **SDK** to your app's code, or by enabling the **Application Insights agent** (autoinstrumentation, **no code changes**).
- It monitors:
  - **request rates, response times and failure rates**
  - **dependency calls** (databases, REST APIs) and how they perform
  - **page views**, **page load times**, user and session counts
  - **performance counters** (CPU, memory, network) on the server
- **Availability tests** send **synthetic requests** at regular intervals to check the app responds, even when real traffic is low.

There are two ways to use it:

| | **Proactive** | **Reactive** |
|---|---|---|
| When | **Before** users complain | **After** something went wrong |
| What you do | Watch **availability, performance and usage** trends, and let smart detection warn you | Review the app's execution (requests, exceptions, dependency calls) to find the **root cause** |
| Example | "Response times have crept up 30% this week" | "Why did checkout fail at 14:02? → the payment API call timed out" |

::: info Keywords
"**APM**", "application performance monitoring", "**availability, performance and usage** of web apps", "**root cause** of app failures", "**dependency** calls", "**page views**" → **Application Insights** (an extension/feature of Azure Monitor)
:::

::: danger EXAM TRAP: Log Analytics vs Application Insights
- **Log Analytics** = the **query tool** (KQL) for **any** log data in Azure Monitor.
- **Application Insights** = **app-level** telemetry (response times, exceptions, dependencies, users).
- "Analyze **why the web app is slow** / which **dependency** fails" → **Application Insights**. "**Write a query** across logs from many VMs" → **Log Analytics**.
:::

## Which monitoring tool?

| If the question says... | Answer |
|---|---|
| "Is **Azure itself** having an outage across **all regions**?" | **Azure status** |
| "Is an Azure **incident or planned maintenance** affecting **the services and regions I use**?" | **Service Health** |
| "Notify me of Azure **planned maintenance** for my resources" | **Service Health alert** |
| "Is **this specific VM** available, and was its downtime caused by Azure?" | **Resource Health** |
| "**Recommendations** to **reduce cost** / improve security, reliability, performance" | **Azure Advisor** |
| "Identify **underutilized** VMs that could be resized or shut down" | **Azure Advisor** (Cost) |
| "Collect **metrics and logs** from Azure, on-prem and other clouds in one platform" | **Azure Monitor** |
| "**Query logs** with **KQL**" | **Log Analytics** |
| "Email me when **CPU > 90%**" | **Azure Monitor metric alert** + **action group** |
| "Trigger a **Logic App / runbook** when an alert fires" | **Action group** |
| "Who **deleted** the VM yesterday?" | **Activity log** (Azure Monitor) |
| "Monitor a web app's **response times, failure rates, dependency calls, page views**" | **Application Insights** |
| "Check the app is reachable from around the world **every 5 minutes**" | **Application Insights availability test** |
| "How much did we **spend** last month?" | **Cost Management** (not a monitoring tool!) |

::: tip Remember
**Advisor advises. Service Health reports on Azure's health. Monitor watches YOUR stuff.**
Inside Monitor: **Log Analytics queries**, **alerts notify**, **Application Insights watches apps**.
:::

## Exam traps

::: danger EXAM TRAP: Advisor doesn't enforce
"Azure Advisor can **prevent** deployment of VMs that aren't backed up" → **No**. Advisor only **recommends**. **Azure Policy** prevents.
:::

::: danger EXAM TRAP: Azure status is not personalized
Azure status shows **all regions and all services** for everyone. For a view of **your** services and regions, plus alerts, use **Service Health**.
:::

::: danger EXAM TRAP: Application Insights isn't Azure-only
Application Insights can monitor apps hosted **on-premises or in other clouds**, as long as they can send telemetry to Azure. The same is true of Azure Monitor in general.
:::

## Quick self-check

1. You want to be emailed when Microsoft schedules maintenance affecting your VMs in West Europe. → *Service Health alert*
2. Which Advisor category recommends buying reservations? → *Cost*
3. A web app is slow, and you need to know which downstream SQL call is responsible. → *Application Insights (dependency tracking)*
4. Query performance data from 200 VMs using KQL. → *Log Analytics*
5. One VM shows "Unavailable", and you want to know whether Azure caused it. → *Resource Health*
6. Which component defines **who** is notified when an alert fires? → *An action group*
7. Where are Azure Monitor **logs** stored, and where are **metrics** stored? → *Logs: a Log Analytics workspace (KQL). Metrics: a separate time-series metrics store.*
8. Which alert type needs **no threshold** and learns your app's normal failure rate? → *Smart detection (Application Insights)*
9. Name the five Advisor categories. → *Reliability, Security, Performance, Operational excellence, Cost (R-SPOC)*

Want more? Head to the [Drill](/exam/drill?topic=azure-monitor).
