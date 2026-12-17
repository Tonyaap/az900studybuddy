---
title: Cost management
order: 1
outline: deep
---

# Cost management in Azure

> **Skills outline:** *Describe cost management in Azure* (Domain 3, Describe Azure management and governance, 30–35%)
> - Describe factors that can affect costs in Azure
> - Explore the pricing calculator
> - Describe cost management capabilities in Azure
> - Describe the purpose of tags

::: warning Correction
Many courses still list *"Compare the pricing calculator and the total cost of ownership (TCO) calculator"*. That was the **older** skills outline. The current outline (July 20, 2026) says only **"Explore the pricing calculator"**, because the TCO calculator was **retired** ([see below](#the-tco-calculator-retired)). Still learn what the TCO calculator was for, because older questions can still show up.
:::

## Factors that affect costs

Azure is **consumption-based**: you pay for what you use and stop paying when you release it. The Microsoft Learn module currently lists **six** cost factors, and puts network traffic under geography:

| Factor | What it means | Example |
|---|---|---|
| **Resource type** | The type of resource, its settings (tier, size, redundancy) and its region all change the price. | A premium SSD costs more than a standard HDD. A VM's price depends on cores, OS licence, disks and NIC. |
| **Consumption** | Pay-as-you-go: use more this billing cycle, pay more. Commitment discounts are available for predictable workloads. | Reservations, savings plans, Spot (see [Cost optimization options](#cost-optimization-options)). |
| **Maintenance** | Leftover resources keep costing money. Deleting a VM may leave its disks, public IP or NIC behind. | Regularly clean up orphaned resources. Resource groups help keep things organised. |
| **Geography** | Prices differ by region (power, labour, taxes and fees differ). Network traffic is also priced by geography. | The same VM can cost more in one region than another. |
| **Subscription type** | Some subscriptions include usage allowances. | The Azure free account: popular services free for 12 months, credit for the first 30 days, and more than 25 always-free products. |
| **Azure Marketplace** | Third-party solutions can carry the vendor's charges on top of the Azure resources they use. The vendor sets the billing structure. | A preconfigured firewall appliance VM: you pay for the VM **and** the vendor's software. |

### The older list of four factors {#the-crams-four-factors}

Many courses use Microsoft's **older** list of four factors. It maps one-to-one onto the current six:

| Older Learn list | Current Learn list | In one line |
|---|---|---|
| **Resource types** | Resource type | What you deploy, and its size, tier and settings |
| **Services** | Subscription type | Billing differs by how you buy Azure (Enterprise Agreement, direct online, Cloud Solution Provider) |
| **Location** | Geography | Same resource, different price per region |
| **Ingress and egress traffic** | Geography (network traffic) | Into Azure = generally **free** · out of Azure = **charged** |
| *(not in the older list)* | **Consumption**, **Maintenance**, **Azure Marketplace** | Usage volume, forgotten leftovers, third-party charges |

### Network traffic and billing zones

- **Bandwidth** means data moving in and out of Azure datacenters.
- **Inbound** data transfer (ingress, data going **into** Azure datacenters) is **generally free**. Microsoft's wording is "*some* inbound data transfers are free".
- **Outbound** data transfer (egress, data **leaving** Azure datacenters) is **charged**, and its price depends on the **billing zone**.
- A **billing zone** is a geographical grouping of Azure regions used for data-transfer pricing. It is **not** the same as an **availability zone**.
- Moving data within one geography (for example within Europe) costs less than moving it between geographies (for example from Europe to Asia).

::: info Keywords
"data **uploaded** into Azure" → generally **free** · "data **downloaded** from Azure / leaving Azure" → **charged** (by billing zone) · "billing zone" → a grouping of regions for **data-transfer pricing**, not resiliency
:::

## Cost optimization options

| Option | How it works | Best for |
|---|---|---|
| **Pay-as-you-go** | No commitment. Pay per use. | Unpredictable, short-lived or new workloads |
| **Reservations** (Azure Reservations) | Commit to **specific** resource capacity for **1 or 3 years** in exchange for a discount. Applies to services such as VMs, databases and storage. | Stable, predictable, long-running workloads (a 24/7 production database) |
| **Azure savings plan for compute** | Commit to a fixed **hourly spend** on eligible compute for **1 or 3 years**. Azure applies the discount across eligible compute automatically, whatever the VM type or region. | Steady spend, but you need **flexibility** across compute services, sizes or regions |
| **Spot pricing** (Spot VMs) | Use Azure's **unused capacity** at a deep discount. Azure can **evict** the VM when it needs the capacity back. | Interruptible, fault-tolerant work: batch jobs, rendering, dev/test |
| **Azure Hybrid Benefit** | Reuse your existing on-premises **Windows Server** and **SQL Server** licences (with Software Assurance or qualifying subscriptions) on Azure. Also works for RHEL and SUSE Linux subscriptions. | Organisations that already own the licences |

::: tip Remember
**Reservation** = commit to a *resource*. **Savings plan** = commit to a *spend per hour*. **Spot** = cheap but *can be evicted*. **Hybrid Benefit** = bring *licences you already own*.
:::

### How big are the discounts? {#how-big-are-the-discounts}

<div class="sb-diagram">
  <div class="cap">💸 Maximum discount compared with pay-as-you-go (Microsoft's "up to" figures)</div>
  <div class="bars disc">
    <span>⚡ Spot VMs</span><span class="track"><span class="bar" style="width:90%"></span></span><strong>90%</strong>
    <span>🪪 Hybrid Benefit</span><span class="track"><span class="bar" style="width:80%"></span></span><strong>80%</strong>
    <span>📅 Reservations</span><span class="track"><span class="bar" style="width:72%"></span></span><strong>72%</strong>
    <span>⏱️ Savings plan</span><span class="track"><span class="bar" style="width:65%"></span></span><strong>65%</strong>
    <span>💳 Pay-as-you-go</span><span class="track"><span class="bar acc" style="width:1.5%"></span></span><strong>0%</strong>
  </div>
  <div class="note">"Up to" means the best case for one specific VM and region. Hybrid Benefit's 80% is for Windows Server <strong>combined with a reservation</strong>. The price of Spot's 90%: no SLA and <strong>eviction</strong> at any time.</div>
</div>

| | **Reservations** | **Spot pricing** | **Azure Hybrid Benefit** |
|---|---|---|---|
| Older name | *Reserved instances* (VMs) and *reserved capacity* (databases and so on) | Spot pricing | *Hybrid use benefit* |
| What you do | Commit for **1 or 3 years** | Use Azure's **unused** capacity | Reuse licences **you already own** |
| Applies to | VMs **and** many other services: SQL Database, Cosmos DB, Synapse Analytics, Redis, Blob storage, Azure Files, App Service… | **VMs only** (single VMs and VM scale sets) | **Windows Server** and **SQL Server** (with **Software Assurance** or a qualifying subscription), **RHEL** and **SUSE** Linux |
| Catch | Pay even if you don't use it | **No SLA**. Evicted when Azure needs the capacity back | Only saves the **licence** part of the price |
| Workload | **Predictable**, steady, always-on | **Interruptible**: batch, rendering, dev/test | Any workload where you own the licences |

::: warning Correction
- Many courses split **reserved instances** (VMs) and **reserved capacity** (databases). Those were the older names. Microsoft now sells both as **Azure Reservations**. The idea is the same: a 1- or 3-year commitment that buys a discount on one specific product.
- You'll also read that reserved capacity helps with *"predictable **and variable** workloads"*. For the exam: reservations are for **consistent, predictable** usage. Microsoft points **variable** or changing workloads to the **savings plan for compute** (or pay-as-you-go).
- *Hybrid use benefit* is now called **Azure Hybrid Benefit**.
:::

::: info How much do you need to know about Hybrid Benefit? {#hybrid-benefit-priority}
Microsoft's current Learn unit on cost factors (updated March 2026) lists pay-as-you-go, reservations, savings plan and Spot. It no longer names Hybrid Benefit; it only says a VM's price includes *"licensing for the operating system"*. Many courses and older exam questions still use it, so learn the one-liner: **"existing Windows Server / SQL Server licences with Software Assurance" → Azure Hybrid Benefit**. In the portal it's the checkbox *"Would you like to use an existing Windows Server license?"* when you [create a VM](../2-architecture-services/demo-create-vm).
:::

::: danger EXAM TRAP: a VM reservation doesn't cover the Windows licence
A **Reserved VM Instance** only discounts the VM's **compute**. It doesn't cover the Windows Server licence, storage or networking. To stop paying for the licence, add **Azure Hybrid Benefit**. That's why the two are **combined** for the biggest saving on Windows VMs.
:::

::: info Keywords
"**1-year or 3-year** commitment", "steady/**predictable** workload" → **Reservation** · "can be **interrupted**", "**unused** capacity", "up to **90%**" → **Spot** (VMs only) · "**existing on-premises licences**", "**Software Assurance**" → **Azure Hybrid Benefit** · "commit to an **hourly spend**", "flexible across VM types/regions" → **savings plan**
:::

#### Which discount? {#which-discount}

<div class="sb-diagram">
  <div class="flow"><div class="node">⏸️ Can the work be <strong>interrupted</strong>?</div><div class="arrow">yes: batch, rendering, dev/test</div><div class="node ok">⚡ Spot VMs</div></div>
  <div class="flow"><div class="node">🔁 Same resource, running <strong>1–3 years</strong>?</div><div class="arrow">yes: a 24/7 VM or database</div><div class="node ok">📅 Reservation</div></div>
  <div class="flow"><div class="node">🔀 Steady spend, but VM types/regions <strong>change</strong>?</div><div class="arrow">yes</div><div class="node ok">⏱️ Savings plan</div></div>
  <div class="flow"><div class="node">🪪 Already own Windows/SQL <strong>licences + SA</strong>?</div><div class="arrow">yes: <strong>stacks</strong> with the options above</div><div class="node ok">Azure Hybrid Benefit</div></div>
  <div class="flow"><div class="node">❓ New or unpredictable workload?</div><div class="arrow">no commitment</div><div class="node">💳 Pay-as-you-go</div></div>
</div>

### What are those reservable services? {#reservable-services}

The usual reserved-capacity examples, in short:

| Service | What it is | Type |
|---|---|---|
| **Azure SQL Database** | A fully managed **relational** (SQL Server) database. Microsoft handles patching, backups and high availability. | PaaS database |
| **Azure Cosmos DB** | A **globally distributed NoSQL** database: replicate it to any region, millisecond response times. | PaaS database |
| **Azure Synapse Analytics** | **Data warehouse** and big-data analytics: run reports over huge amounts of data. | PaaS analytics |
| **Azure Cache for Redis** | An **in-memory cache**: keeps frequently used data in RAM so apps respond faster. Being retired in favor of **Azure Managed Redis** (by 2028). | PaaS cache |

::: tip Remember
You don't need to know these databases in depth for the current AZ-900 outline. The exam point is: **reservations aren't only for VMs**. Databases, analytics, caches and storage can be reserved too. **Spot**, by contrast, is **VMs only**.
:::

## The pricing calculator

The **Azure pricing calculator** is a free web tool that **estimates the cost of Azure services before you deploy them**.

- You add products (VMs, storage, databases, networking), choose region, tier, redundancy, hours and so on, and get a monthly estimate.
- You can estimate individual resources, build a whole solution, or start from an example scenario.
- It's **for information only**: **nothing is provisioned** and you are **not charged** for anything you add.
- Prices are **estimates**. Actual cost depends on real usage and any agreements or discounts you have.

::: info Keywords
"**estimate** the monthly cost of", "**before** deploying", "compare the cost of tiers or regions for a new solution" → **pricing calculator**
:::

## The TCO calculator (retired)

The **Total Cost of Ownership (TCO) calculator** compared the cost of running workloads **on-premises** (servers, licensing, electricity, datacentre space, IT labour) with running the same workloads **in Azure** over several years.

::: warning The TCO calculator has been retired
The current Microsoft Learn AZ-900 module states: *"The Total Cost of Ownership (TCO) calculator has been retired."* The old TCO calculator URL on azure.microsoft.com now redirects to a Microsoft FinOps blog post. For migration cost and savings analysis, Microsoft now points to the **Azure Migrate business case** feature, and to the **pricing calculator** for estimating Azure services.

Older practice questions (and possibly some exam items) still mention the TCO calculator, so learn its **purpose**: on-premises vs Azure comparison.
:::

::: warning Correction
You'll sometimes read that the TCO calculator lets you *"compare the TCO of **different Azure services and regions**"*. That's the **pricing calculator**'s job: pick a service, switch the region or tier, and see the new monthly price. The TCO calculator compared **your on-premises datacenter** with **Azure**. It did estimate **savings from migrating** workloads, with a **detailed breakdown** per cost component.
:::

::: info Keywords
"**migrate**", "**on-premises vs Azure**", "potential **savings**", "total cost of **ownership**" → **TCO calculator** (today: **Azure Migrate business case**) · "**estimate**", "**before you deploy**", "regions, services, **SKUs**" → **pricing calculator**
:::

## Pricing calculator vs TCO calculator

| | **Pricing calculator** | **TCO calculator** (retired) |
|---|---|---|
| **Question it answers** | "What will these **Azure services** cost?" | "Is it cheaper to run this **on-premises or in Azure**?" |
| **Inputs** | Azure products, region, tier, quantity, hours | Your current on-prem servers, databases, storage, networking, plus assumptions (power, labour) |
| **Output** | Estimated **monthly Azure cost** | Side-by-side **on-prem vs Azure** cost over several years |
| **Timing** | Before deploying new Azure resources | Before a migration decision |
| **Status** | Current | Retired. Use the **Azure Migrate business case** for migration TCO |

::: danger EXAM TRAP: neither calculator shows what you actually spent
Both calculators produce **estimates** only. To see **actual** spending, use **Microsoft Cost Management** (cost analysis).
:::

## Microsoft Cost Management

**Microsoft Cost Management** (in the portal under *Cost Management + Billing*) is a set of tools to **analyze, monitor and manage the Azure spending you already have**. It works on **actual** costs, not estimates.

### Cost analysis

A visual exploration of your costs. You can group and filter by **subscription, resource group, service, region, resource, tag** and billing period, see **accumulated costs** over time, and **forecast** trends against a budget.

### Cost alerts

Cost alerts gather all cost-related alerts in one place. Microsoft lists **three types**:

| Alert type | Triggered when | Who it's for |
|---|---|---|
| **Budget alerts** | Spending (or, through the Consumption API, usage) reaches or exceeds a **threshold you define** on a budget | Anyone who creates a budget. An email goes to the budget's recipients. |
| **Credit alerts** | Your **Azure Prepayment** (formerly *monetary commitment*) is being used up. Generated automatically at **90%** and **100%** of the credit balance. | **Enterprise Agreement (EA)** customers |
| **Department spending quota alerts** | A department's spending reaches a fixed threshold of its quota (for example **50%** or **75%**) | **Enterprise Agreement** customers |

### Budgets

A **budget** sets a spending limit for a scope (subscription, resource group, service type and so on) with one or more **alert thresholds**.

- A budget **does not stop spending by itself**. It raises alerts.
- You **can** connect a budget to **automation** (for example through an action group) that shuts down or changes resources when a threshold is reached.

### Recommendations

Cost Management surfaces **cost optimization recommendations** (for example right-size or shut down underused VMs, buy reservations). These come from **Azure Advisor**'s *Cost* category.

## Which cost tool?

The key idea: some tools are for **before** you deploy, others for **after**.

<div class="sb-diagram">
  <div class="costline">
    <div class="box sub"><div class="lbl">📝 Before you deploy <small>estimates</small></div>
      <div class="chips"><span class="chip">🧮 Pricing calculator</span><span class="chip">🏢→☁️ TCO calculator <em>(retired)</em> / Azure Migrate business case</span></div>
    </div>
    <div class="ca-arrow">🚀</div>
    <div class="box rg"><div class="lbl">📊 After you deploy <small>actual spend</small></div>
      <div class="chips"><span class="chip">💰 Cost Management: analysis, budgets, alerts</span><span class="chip">💡 Advisor: cost recommendations</span></div>
    </div>
  </div>
  <div class="box mg tagband"><div class="lbl">🏷️ Tags <small>throughout: label resources so you can split costs by owner, cost center, app or environment</small></div></div>
</div>

| Scenario | Tool |
|---|---|
| Estimate the monthly cost of a solution you haven't built yet | **Pricing calculator** |
| Compare running an existing datacentre with running it in Azure | **TCO calculator** (retired. Today: **Azure Migrate business case**) |
| See last month's **actual** spend by resource group or tag | **Cost Management**, cost analysis |
| Get an email when spending hits 80% of the monthly limit | **Cost Management**, budget + **budget alert** |
| Get personalised advice on **how to reduce** spending (idle VMs, reservations) | **Azure Advisor** (Cost category), also shown in Cost Management |
| Group costs by department or project | **Tags** + cost analysis |
| Force every new resource to carry a `CostCenter` tag | **Azure Policy** |

::: danger EXAM TRAP: Cost Management vs Advisor
- **Cost Management** = *where did my money go?* (analysis, budgets, alerts).
- **Advisor** = *how could I do better?* (recommendations in 5 categories, Cost being one of them).
:::

## Tags

**Tags** are **name/value pairs** of **metadata** (for example `Environment = Production`, `CostCenter = 1234`) that you apply to **resources, resource groups and subscriptions**. You **can't** tag management groups.

Microsoft's wording: tags **logically organize** your resources, resource groups and subscriptions into a **taxonomy**. Common tags:

<div class="sb-diagram">
  <div class="box rg"><div class="lbl">🖥️ vm-web-01 <small>tags</small></div>
    <div class="chips"><span class="chip"><code>Owner</code> = lisa@contoso.com</span><span class="chip"><code>CostCenter</code> = 4410</span><span class="chip"><code>App</code> = webshop</span><span class="chip"><code>Environment</code> = Production</span></div>
  </div>
  <div class="note">Each tag is a <strong>name = value</strong> pair. Cost analysis can group the bill by any of these names.</div>
</div>

### What tags are used for

| Use | Example |
|---|---|
| **Resource management** | Find every resource that belongs to the `Owner = Finance` team |
| **Cost management and optimization** | Group costs by `CostCenter` or `Project`, allocate internal charges, track budgets |
| **Operations management** | Tag business criticality (`Impact = Mission-critical`) to define SLAs |
| **Security** | Classify data, e.g. `Confidentiality = Confidential` |
| **Governance and regulatory compliance** | Mark resources that fall under, e.g., ISO 27001 |
| **Workload optimization and automation** | Tag the workload or app name so automation (e.g. Azure DevOps) can act on it |

You manage tags through the **portal, Azure PowerShell, the Azure CLI, ARM templates or the REST API**, and you enforce them with **Azure Policy**.

### Tag rules and limits

- **Maximum of 50 tag name/value pairs** per resource, resource group or subscription. (A few resource types allow only 15.)
- Tag **name**: up to 512 characters (128 for storage accounts). Tag **value**: up to 256 characters.
- Tag **names are case-insensitive** for operations. Tag **values are case-sensitive**.
- Tags are stored as **plain text**. Never put secrets in them.
- Not every resource type supports tags. Classic resources don't.
- Tags **don't affect** how a resource works, who can access it, or whether it can be deleted. They're just labels.

### Tags are not inherited

**Resources do NOT inherit tags** from their resource group or subscription. A tag on a resource group appears only on the resource group.

To get inheritance you must **configure** it:
- **Azure Policy** built-in definitions can **require** a tag, **add** a tag, or **inherit a tag from the resource group or subscription** (using the *modify* effect).
- Cost Management also has a **tag inheritance** setting that applies to **cost data** only. It doesn't write tags onto the resources.

::: danger EXAM TRAP: "Resources inherit tags from their resource group"
**No.** By default **tags are not inherited**. Compare: **RBAC role assignments, Azure Policy assignments and resource locks ARE inherited** by child scopes. Tags are the odd one out.
:::

::: info Keywords
"organise / categorise resources for **billing** or **cost reporting**", "identify the **cost center** or **environment**", "add **metadata**" → **tags** · "**ensure** every resource **has** a tag" → **Azure Policy**
:::

## Exam traps

::: danger EXAM TRAP: inbound vs outbound data
**Inbound** (into Azure) data transfer is generally **free**. **Outbound** (out of Azure) is **charged** by billing zone. "Uploading 5 TB to Azure Storage incurs data transfer charges" → **No** (you still pay for the storage itself and for transactions).
:::

::: danger EXAM TRAP: same resource, different price
"Identical VMs always cost the same in every region" → **No**. Region (geography) is a cost factor.
:::

::: danger EXAM TRAP: deleting a VM doesn't delete everything
Disks, public IP addresses and NICs can be left behind and keep costing money. That's the **maintenance** cost factor.
:::

::: danger EXAM TRAP: a budget is not a hard cap
A budget **alerts**. It only stops resources if **you** wire it to automation. (Spending limits on free or credit-based subscriptions are a different feature.)
:::

## Quick self-check

1. You want to know what three VMs and a SQL database will cost per month **before** deploying them. → *Pricing calculator*
2. Finance wants last quarter's **actual** spend broken down by department. → *Cost Management cost analysis, grouped by a department tag*
3. You tag a resource group `Env = Prod`. Do the VMs inside it get the tag? → *No. Tags aren't inherited unless you use Azure Policy to add or inherit them.*
4. A batch job can tolerate interruptions, and you want the lowest price. → *Spot VMs*
5. An EA customer wants notification at 90% of their Azure Prepayment. → *Credit alert (automatic at 90% and 100%)*
6. Is data uploaded into an Azure region charged for transfer? → *Generally no. Inbound is free and outbound is charged.*
7. Can you buy Spot pricing for Azure SQL Database? → *No. Spot is for **VMs** (and VM scale sets) only. SQL Database can be **reserved**.*
8. You want to compare the monthly price of the same VM in two regions before deploying. → *Pricing calculator (not the TCO calculator)*
9. Your Windows VMs have a 3-year reservation. Are you still paying for the Windows licence? → *Yes, unless you also apply **Azure Hybrid Benefit***

Want more? Head to the [Drill](/exam/drill?topic=cost-tools).
