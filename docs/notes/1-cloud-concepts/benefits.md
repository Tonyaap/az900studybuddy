---
title: Benefits of cloud services
order: 2
outline: deep
---

# Benefits of cloud services

> **Skills outline:** *Describe the benefits of using cloud services* (Domain 1, Describe cloud concepts, 25–30%)
> - Describe the benefits of high availability and scalability in the cloud
> - Describe the benefits of reliability and predictability in the cloud
> - Describe the benefits of security and governance in the cloud
> - Describe the benefits of manageability in the cloud

## Exam phrase cheat sheet

The exam rarely names the benefit. It **describes** it, and you pick the name. Learn these patterns:

| Benefit | What the exam phrase looks like |
|---|---|
| **High availability** | "remains **available/accessible** regardless of disruptions", "**uptime** guarantee", "**SLA** of 99.95%", "minimal **downtime**" |
| **Scalability** | "**adjust resources to meet demand**", "handle **increased load**", "add **more CPU/RAM**" (vertical), "add **more VMs/instances**" (horizontal) |
| **Elasticity** | "**automatically** add or remove resources as demand changes", "**autoscale**", "don't pay for idle capacity after the spike" |
| **Reliability** | "**recover from failures** and continue to function", "**if one region fails, other regions keep running**", "**decentralized design**", "resilient" |
| **Predictability (performance)** | "**consistent** customer experience", "predict the **resources needed**", "**autoscaling** and **load balancing**" |
| **Predictability (cost)** | "**forecast** cloud spend", "**estimate** costs", "track usage in **real time**", "**pricing calculator**" |
| **Security** | "choose the level of **security control** you need", "**DDoS** protection", "patches applied **automatically**" (PaaS/SaaS) |
| **Governance** | "**templates** ensure resources meet **standards and regulatory requirements**", "**auditing** flags **non-compliant** resources", "update resources **at scale**" |
| **Manageability: management *of* the cloud** | "**autoscale**", "deploy from a **preconfigured template**", "**monitor health and automatically replace failing resources**", "**automatic alerts** on metrics" |
| **Manageability: management *in* the cloud** | "manage through a **web portal**, **CLI**, **APIs** or **PowerShell**" |
| *Agility* (older term) | "**deploy and configure** resources **quickly**" |
| *Geo-distribution / global reach* (older term) | "deploy apps and data to **regions close to users**" |

## Course words vs Microsoft's names {#the-cram-list-vs-microsofts-names}

Many video courses sum up cloud benefits as **cost-effective, global, secure, scalable, elastic, always current**. That's a great memory hook, but the current exam uses **Microsoft Learn's** headings. Translate them like this:

| Course word | What it means | Where Microsoft files it (exam wording) |
|---|---|---|
| **Cost-effective** | Pay-as-you-go, no CapEx, [economies of scale](./cloud-computing#economies-of-scale) | [Consumption-based model](./cloud-computing#consumption-based-model), [cost predictability](#cost-predictability) |
| **Global** | Deploy in regions close to users worldwide | [Reliability](#reliability) (decentralized design); older term *geo-distribution* |
| **Secure** | Provider's security expertise, DDoS protection, automatic patching | [Security and governance](#security-and-governance) |
| **Scalable** | Adjust resources to meet demand (up/down, out/in) | [Scalability](#scalability) |
| **Elastic** | Scale **automatically** with demand, both directions | [Elasticity and autoscale](#elasticity-and-autoscale) |
| **Always current** | The provider keeps the platform patched and up to date, and new features keep arriving | [Security and governance](#security-and-governance) ("patches and updates applied automatically") |

**Why organizations move:** to **transfer risk and operational responsibility** to the provider, so they can **focus on innovation** instead of running datacenters.

::: danger EXAM TRAP: course words aren't always answer options
The exam's answer options usually use **Microsoft's** names: *high availability, scalability, reliability, predictability, security, governance, manageability*. If you think "elastic" or "always current", map it to the official name before choosing.
:::

## High availability

**High availability** focuses on **ensuring maximum availability, regardless of disruptions or events that may occur.** When you design a solution, you account for the **availability guarantees** of each service. In Azure, these guarantees are published in **service-level agreements (SLAs)**.

- **Availability** covers the **infrastructure, applications and services**: can users actually reach and use the system?
- It's usually expressed as a **number of 9s**: "three 9s" = 99.9%, "five 9s" = **99.999%** (about 26 seconds of downtime a month).
- **Availability vs uptime:** the two are often used interchangeably, but **uptime** simply measures **how long a system is running**. A server can be "up" while users still can't use it (for example, the network in front of it is down), so it's up but not *available*.

- An **SLA** is Microsoft's formal commitment to a **minimum uptime percentage** for a service (usually measured **per month**). If Microsoft misses it, you're eligible for a **service credit** (a discount on your bill), not a refund of your losses.
- SLAs depend on the **service and how you deploy it** (for example, more instances or availability zones usually mean a higher SLA).
- Some offerings have **no SLA at all**, for example **Azure Spot VMs**.

### SLAs and downtime math

Every extra "9" cuts the allowed downtime **by a factor of 10**.

| SLA | Downtime / week | Downtime / month (**30-day** month) | Downtime / month (**average** month) | Downtime / year (365 days) |
|---|---|---|---|---|
| 99% | 1.68 h | 7.2 h | 7.3 h | 3.65 days (87.6 h) |
| **99.9%** | 10.1 min | **43.2 min** | **43.8 min** | 8.76 h |
| **99.95%** | 5 min | **21.6 min** | **21.9 min** | 4.38 h |
| **99.99%** | 1.01 min | **4.32 min** | **4.38 min** | 52.56 min |
| 99.999% | 6 s | 25.9 s | 26.3 s | 5.26 min |

<div class="sb-diagram">
  <div class="cap">⏱️ Allowed downtime per month (30-day month), drawn to scale</div>
  <div class="bars sla">
    <span>99%</span><span class="track"><span class="bar acc" style="width:100%"></span></span><strong>7.2 h</strong>
    <span>99.9%</span><span class="track"><span class="bar" style="width:10%"></span></span><strong>43.2 min</strong>
    <span>99.95%</span><span class="track"><span class="bar" style="width:5%"></span></span><strong>21.6 min</strong>
    <span>99.99%</span><span class="track"><span class="bar" style="width:1%"></span></span><strong>4.32 min</strong>
    <span>99.999%</span><span class="track"><span class="bar" style="width:0.4%"></span></span><strong>26 s</strong>
  </div>
  <div class="note">Each extra <strong>9</strong> shrinks the bar to <strong>a tenth</strong>. More nines = <strong>less</strong> downtime.</div>
</div>

**Why two monthly numbers for 99.9%?**
- Microsoft's commonly quoted table uses a **30-day month**: 30 × 24 × 60 = **43,200 minutes** × 0.1% = **43.2 min**.
- An **average** month is 1/12 of a 365-day year: 525,600 / 12 = **43,800 minutes** × 0.1% = **43.8 min**.
- Either answer means "**about 43–44 minutes per month**". If an answer option says **43.2**, that's the one Microsoft intends.

::: tip Remember
**99.9 → ~43 min/month · 99.95 → ~22 min/month · 99.99 → ~4.3 min/month.**
Higher percentage = **less** downtime. 99.99% allows **less** downtime than 99.95%.
:::

### Composite SLAs

When an application **depends on several services**, and all of them must work for the app to work, the SLAs **multiply**. The result, the **composite SLA**, is **lower than each individual SLA**.

> **Example:** a web app on **App Service (99.95%)** that needs **Azure SQL Database (99.99%)**:
> 0.9995 × 0.9999 = 0.99940005 → **≈ 99.94%**

<div class="sb-diagram">
  <div class="flow"><div class="node">👤 Users</div><div class="arrow">needs</div><div class="node">🌐 App Service<small>SLA 99.95%</small></div><div class="arrow">needs</div><div class="node">🗄️ Azure SQL Database<small>SLA 99.99%</small></div></div>
  <div style="text-align:center;margin-top:8px"><span class="node bad" style="display:inline-block">🔗 Composite SLA = 0.9995 × 0.9999 ≈ <strong>99.94%</strong><small>lower than either service on its own</small></span></div>
  <div class="note">A chain is only as strong as all of its links together: <strong>multiply</strong>, so adding a dependency always lowers the composite SLA.</div>
</div>

- **Adding a dependency always lowers** the composite SLA. Two services at 99.9% give 99.9% × 99.9% ≈ **99.8%**.
- To **raise** availability you add **redundancy** (for example, deploy the app in a second region with failover). Then the app fails only if **both** copies fail.

::: danger EXAM TRAP: composite SLA ≠ the lowest SLA, ≠ the average
For dependent services, the composite is **lower than the lowest** individual SLA. 99.95% × 99.99% is **99.94%**, not 99.95% and not 99.97%.
:::

## Scalability

**Scalability** is **the ability to adjust resources to meet demand.**

- If traffic suddenly peaks and systems are overwhelmed, you **add resources** to handle the increased demand.
- Because the cloud is consumption-based, scalability also means **you don't overpay**: when demand drops, you **reduce** resources and therefore costs.
- In plain words: **how well does the system handle growth in users or work?**

::: info What does "SKU" mean?
**SKU = Stock Keeping Unit.** In Azure it's the **specific size or tier** of a product you pick, for example the VM size `Standard_D4s_v5`, an App Service plan tier (Basic, Standard, Premium) or a storage account SKU (`Standard_LRS`). You'll also read that scalability is "controlled by SKU or tier selection". That's true for **vertical** scaling (choose a bigger SKU = scale **up**). **Horizontal** scaling is controlled by the **instance count** instead (more VMs = scale **out**). Both count as scalability.
:::

### Vertical vs horizontal scaling

<div class="sb-diagram">
  <div class="row">
    <div class="box sub"><div class="lbl"><span>↕ Vertical: scale <strong>up</strong> / down</span> <small>bigger box</small></div>
      <div class="vms"><span class="vm s">2 vCPU</span><span style="color:var(--vp-c-text-3)">➜</span><span class="vm l">8 vCPU<br>32 GB</span></div>
      <div class="note">Same <strong>one</strong> VM, a bigger <strong>SKU</strong>. Often needs a restart. Limit: the biggest size that exists.</div>
    </div>
    <div class="box rg"><div class="lbl"><span>↔ Horizontal: scale <strong>out</strong> / in</span> <small>more boxes</small></div>
      <div class="vms"><span class="vm s">VM</span><span style="color:var(--vp-c-text-3)">➜</span><span class="vm s">VM</span><span class="vm s">VM</span><span class="vm s">VM</span><span class="vm s">VM</span></div>
      <div class="note">More <strong>instances</strong> behind a load balancer (e.g. a VM Scale Set). Can be <strong>automatic</strong> = elasticity.</div>
    </div>
  </div>
</div>

| | **Vertical scaling** | **Horizontal scaling** |
|---|---|---|
| What changes | The **capabilities** of a resource (CPU, RAM) | The **number** of resources (instances) |
| Increase | **Scale up**: add CPUs or RAM to a VM | **Scale out**: add more VMs or containers |
| Decrease | **Scale down**: lower CPU/RAM if over-specified | **Scale in**: remove VMs or containers |
| Manual or automatic? | Usually manual (often requires a restart) | **Either automatically or manually** (Microsoft's wording) |
| Azure examples | Resize a VM to a larger size, change an App Service plan tier | **Virtual Machine Scale Sets**, App Service scale-out, autoscale rules |
| Limit | The largest size available | Practically unlimited |

::: tip Remember
**Up/down = bigger/smaller box** (vertical ↕).
**Out/in = more/fewer boxes** (horizontal ↔).
:::

## Elasticity and autoscale

**Elasticity** is **automatic** scalability: the system **adds or removes resources on its own** as demand changes, so capacity tracks demand in both directions.

- It's about reacting **quickly to spikes**: additional instances are **automatically deployed** (scale out) and removed again (scale in).
- **Rapid elasticity** (resources rapidly provisioned and de-provisioned) together with **scalability** lets you grow or shrink your IT footprint as needed, **without excess capacity**. The two are **related but not the same**. Scalability is the *ability* to grow; elasticity is growing and shrinking *automatically and fast*.

- In Azure this is **autoscale** (for example, Virtual Machine Scale Sets or App Service autoscale rules, based on metrics such as CPU or a schedule) and the automatic scaling of **serverless** services.
- Microsoft's current Learn module doesn't use the word "elasticity" much. It describes the same idea as **horizontal scaling "automatically or manually"**, as **autoscaling** under performance predictability, and as "automatically scale resource deployment based on need" under **management of the cloud**. Older exam questions and many practice questions still say **elasticity**.

<div class="sb-diagram">
  <div class="cols2">
    <div><div class="cap">🏢 Fixed capacity (bought for "enough")</div>
      <svg class="linechart" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Fixed capacity at 70 percent while demand peaks at 92 percent">
        <defs><clipPath id="ovfix"><rect x="0" y="0" width="100" height="30"/></clipPath></defs>
        <rect class="waste" x="0" y="30" width="100" height="70"/>
        <polygon points="0,100 0.0,80 8.33,78 16.67,75 25.0,65 33.33,45 41.67,20 50.0,8 58.33,15 66.67,40 75.0,55 83.33,65 91.67,70 100.0,72 100,100" style="fill:var(--vp-c-bg)"/>
        <polygon class="over" points="0,100 0.0,80 8.33,78 16.67,75 25.0,65 33.33,45 41.67,20 50.0,8 58.33,15 66.67,40 75.0,55 83.33,65 91.67,70 100.0,72 100,100" clip-path="url(#ovfix)"/>
        <polyline class="cap" points="0,30 100,30"/>
        <polyline class="demand" points="0.0,80 8.33,78 16.67,75 25.0,65 33.33,45 41.67,20 50.0,8 58.33,15 66.67,40 75.0,55 83.33,65 91.67,70 100.0,72"/>
      </svg>
      <div class="axis"><span>08:00</span><span>one busy day</span><span>20:00</span></div>
      <div class="note">Too much capacity most of the day (<strong>waste</strong>), and still <strong>overloaded</strong> at the peak.</div></div>
    <div><div class="cap">⚡ Elastic (autoscale)</div>
      <svg class="linechart" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Capacity steps up and down just above demand">
        <polygon class="waste" points="0,100 0.0,70 8.33,70 8.33,60 16.67,60 16.67,60 25.0,60 25.0,50 33.33,50 33.33,30 41.67,30 41.67,10 50.0,10 50.0,0 58.33,0 58.33,0 66.67,0 66.67,30 75.0,30 75.0,40 83.33,40 83.33,50 91.67,50 91.67,60 100.0,60 100.0,60 100,100"/>
        <polygon points="0,100 0.0,80 8.33,78 16.67,75 25.0,65 33.33,45 41.67,20 50.0,8 58.33,15 66.67,40 75.0,55 83.33,65 91.67,70 100.0,72 100,100" style="fill:var(--vp-c-bg)"/>
        <polyline class="cap" points="0.0,70 8.33,70 8.33,60 16.67,60 16.67,60 25.0,60 25.0,50 33.33,50 33.33,30 41.67,30 41.67,10 50.0,10 50.0,0 58.33,0 58.33,0 66.67,0 66.67,30 75.0,30 75.0,40 83.33,40 83.33,50 91.67,50 91.67,60 100.0,60 100.0,60"/>
        <polyline class="demand" points="0.0,80 8.33,78 16.67,75 25.0,65 33.33,45 41.67,20 50.0,8 58.33,15 66.67,40 75.0,55 83.33,65 91.67,70 100.0,72"/>
      </svg>
      <div class="axis"><span>08:00</span><span>one busy day</span><span>20:00</span></div>
      <div class="note">Capacity <strong>follows demand automatically</strong>, up <strong>and</strong> down: little waste, no overload.</div></div>
  </div>
  <div class="legend"><span><i class="ln"></i>Demand</span><span><i class="ln cap"></i>Capacity</span><span><i class="sw-waste"></i>Paid for but unused</span><span><i class="sw-over"></i>Overloaded</span></div>
</div>

### Scalability vs elasticity vs high availability

| | Question it answers | Trigger | Classic phrase |
|---|---|---|---|
| **Scalability** | *Can we grow (or shrink) to meet demand?* | Load changes (manual or automatic) | "add resources to meet increased demand" |
| **Elasticity** | *Does it grow and shrink **by itself**?* | Load changes, **automatically**, both directions | "automatically add **and remove** resources", "autoscale" |
| **High availability** | *Does it stay **up**?* | Failures and disruptions | "uptime", "SLA", "remain available if a server fails" |
| **Reliability** | *Does it **recover** from failure and keep working?* | Failures, even of a whole **region** | "recover from failures", "other regions keep running" |

::: danger EXAM TRAP: scaling ≠ availability
Adding instances because of **traffic** is **scalability/elasticity**. Adding instances so the app **survives a failure** is **high availability**. Read *why* the resources are added.
:::

## Agility

**Agility is the speed and ease of allocating and deallocating resources.** The cloud lets you provision **vast amounts of computing resources in minutes**. For example, you can deploy a **scale set of 10 VMs** in a few minutes, instead of ordering, racking and configuring 10 physical servers over weeks.

::: info Keywords
"deploy and configure resources **quickly**", "**in minutes** instead of weeks", "experiment and fail fast" → **agility**
:::

::: danger EXAM TRAP: agility vs elasticity
**Agility** is about how **fast you (a person) can provision or remove** resources. **Elasticity** is the system scaling **automatically** with demand. "An admin can deploy 50 VMs in minutes" → agility. "VMs are added automatically when CPU passes 70%" → elasticity.
:::

## Fault tolerance vs high availability vs disaster recovery

These three are all about failures, but at **different levels**:

| Concept | Handles failure of… | Level | Azure examples |
|---|---|---|---|
| **Fault tolerance** | A **component**: a power supply, network card, disk, server or rack | **Component level** | Availability sets (fault domains), redundant hardware, LRS keeping 3 copies |
| **High availability** | A **service**: keeping it up and running for long periods | **Service level** | Multiple instances behind a load balancer, availability zones, SLAs |
| **Disaster recovery (DR)** | A whole **site**: a datacenter or an entire region | **Site level** | Region pairs, geo-redundant storage (GRS), **Azure Site Recovery**, backups in another region |

<div class="sb-diagram">
  <div class="box mg"><div class="lbl">🌍 Disaster recovery <small>survive losing a whole <strong>site</strong>: a datacenter or region</small></div>
    <div class="chips" style="margin-bottom:8px"><span class="chip">Region pairs</span><span class="chip">GRS / GZRS</span><span class="chip">Azure Site Recovery</span><span class="chip">Backups in another region</span></div>
    <div class="box sub"><div class="lbl">🟢 High availability <small>keep the <strong>service</strong> up</small></div>
      <div class="chips" style="margin-bottom:8px"><span class="chip">Multiple instances + load balancer</span><span class="chip">Availability zones</span><span class="chip">SLA</span></div>
      <div class="box rg"><div class="lbl">🔩 Fault tolerance <small>survive a broken <strong>component</strong></small></div>
        <div class="chips"><span class="chip">Disk, NIC, power supply, server, rack</span><span class="chip">Fault domains</span><span class="chip">LRS: 3 copies</span></div>
      </div>
    </div>
  </div>
  <div class="note">Zoom out: <strong>component → service → site</strong>. The bigger the failure, the further out you need to protect.</div>
</div>

::: info What is a "site failure"?
A **site** is a **physical location**, a whole **datacenter** or even an entire **Azure region**. A *site failure* means the whole location is lost or unreachable: a fire, flood, earthquake, long power outage or a regional network cut. You can't fix that by restarting a component or adding instances in the same place. **Disaster recovery** means bringing the workload back up in **another site** (another datacenter or region) from replicated data or backups.
:::

::: tip Remember: component → service → site
**Fault tolerance** survives a broken **part**. **HA** keeps the **service** up. **DR** survives losing the whole **place**.
:::

## Reliability

**Reliability is the ability of a system to recover from failures and continue to function.** It's also one of the pillars of the **Microsoft Azure Well-Architected Framework**.

The Well-Architected Framework splits reliability into **two principles**:

| Principle | Goal |
|---|---|
| **Resiliency** | **Return** an application to a **fully functioning state after a failure** occurs |
| **Availability** | Provide **consistent access** to your application or workload |

- The cloud's **decentralized design** naturally supports a reliable, resilient infrastructure: you can deploy resources in **regions around the world**.
- **If one region has a catastrophic event, other regions keep running.** You can design apps to take advantage of this automatically.
- In some cases the cloud environment **shifts to a different region for you**, with no action on your part.

## Predictability

Predictability means building solutions whose **costs and performance can be predicted**, so you can move forward with confidence. Microsoft splits it into **two kinds**.

::: warning Correction: "costs are known in advance"
You'll often read that predictability means *"costs are known in advance"*. More precisely, costs can be **predicted / forecast** in advance. That's not the same as **fixed**. With consumption-based billing your bill still varies with usage. You predict it with the **pricing calculator** (before deploying) and **Cost Management** forecasts and budgets (while running). Only a **fixed-price** commitment such as a reservation makes a cost truly known up front. And remember that predictability covers **performance** too, not just cost.
:::

Both kinds are heavily influenced by the **Azure Well-Architected Framework**: build around it and you get predictable cost *and* performance.

### Performance predictability

**Predicting the resources needed to deliver a positive experience for your customers.**

- **Autoscaling**: deploy extra resources when demand rises, scale back when it drops.
- **Load balancing**: when traffic is concentrated in one area, redirect some of it to less stressed areas.
- **High availability**: Microsoft lists it among the concepts that support performance predictability.

### Cost predictability

**Predicting or forecasting the cost of your cloud spend.**

- **Track resource use in real time** and monitor that you use resources efficiently: **Microsoft Cost Management** (cost analysis, budgets, alerts).
- **Apply data analytics** to find patterns and trends that help you plan deployments and **predict future costs**.
- **Estimate before you deploy** with the **Azure pricing calculator**.

| Tool | What it predicts | When |
|---|---|---|
| **Autoscaling** | Performance | At runtime |
| **Load balancing** | Performance | At runtime |
| **Azure pricing calculator** | Cost: estimate the cost of Azure services you plan to deploy | **Before** deployment |
| **Microsoft Cost Management** | Cost: analyse actual spend, set budgets and alerts, forecast | **After** deployment (ongoing) |
| **TCO calculator** *(retired)* | Cost: compared on-premises total cost of ownership with Azure | Before migration |

::: warning Correction: the TCO calculator is gone
Many study guides still mention the **Total Cost of Ownership (TCO) calculator**. Microsoft **deprecated it in 2025**, and the old link now redirects to a FinOps blog post. Microsoft now points to the **Azure pricing calculator** (cost estimates) and the **Azure Migrate business case** (on-premises vs Azure TCO/ROI during migration). The July 2026 skills outline only names the **pricing calculator**. If an old-style question still mentions the TCO calculator, remember what it did: **compare on-premises costs with Azure costs**.
:::

::: danger EXAM TRAP: reliability vs predictability
- "**Recover** from failure", "**other regions keep running**" → **reliability**
- "**Forecast** costs", "**consistent** performance via autoscale/load balancing" → **predictability**
:::

## Security and governance

**Governance** is the **rules and policies that guide an organization's cloud operations**, so that it can **secure its data, manage risk, control costs and improve efficiency**. Think of it as the **guidance and guardrails** that keep you as secure, consistent and efficient as possible.

Whether you deploy IaaS or SaaS, cloud features support **governance and compliance**:

- **Templates** help ensure deployed resources meet your **technical standards and regulatory requirements**. When standards change, you can **update resources at scale**. (Azure examples: ARM templates/Bicep, Azure Policy.)
- **Cloud-based auditing** flags resources that are **out of compliance** with your baseline and provides **mitigation strategies**. (Azure examples: Azure Policy compliance, Microsoft Defender for Cloud recommendations.)
- Depending on your operating model, **software patches and updates may be applied automatically**, which helps with both governance and security.

On the **security** side, you pick the model that fits your needs:

| You want… | Choose |
|---|---|
| **Maximum control** of security: you manage the OS and installed software, including patches and maintenance | **IaaS** |
| Patches and maintenance **taken care of automatically** | **PaaS** or **SaaS** |

- Cloud providers are typically **well suited to handle distributed denial of service (DDoS) attacks**, making your network more robust and secure. (Azure: DDoS infrastructure protection is on by default; **Azure DDoS Protection** adds more.)
- Establish a **good governance footprint early** to keep your cloud updated, secure and well managed.

### The WHAT and WHO of security

The exam likes to ask **what** needs protecting and **who** is responsible for it.

**WHAT is protected:**
- **Customer data**: access control, encryption
- **Cloud applications**
- **Infrastructure**

**WHO protects it** depends on the service type: **more control = more security responsibility**.
- **IaaS** gives you the **most control** but also puts the **most security responsibility** on you (OS patching, network controls, apps).
- With **PaaS and SaaS**, Microsoft takes over more of it.
- Your **data, devices and accounts** are always yours. See the [shared responsibility model](./cloud-computing#shared-responsibility-model).

### Azure DDoS Protection

A **DDoS (distributed denial of service)** attack tries to exhaust an application's resources so legitimate users can't reach it.

| Tier | Cost | What you get |
|---|---|---|
| **DDoS infrastructure protection** (formerly "Basic") | **Free, on by default** for every Azure service | Defends against common network-layer attacks |
| **Azure DDoS Network Protection** (formerly **"Standard"**) | Paid, enabled per **virtual network** (one plan can cover many subscriptions) | **Enhanced mitigation** tuned to your resources, plus **attack analytics, metrics, alerting, logging/telemetry**, **DDoS Rapid Response** team, **cost protection**, WAF discounts |
| **Azure DDoS IP Protection** | Paid, **per protected public IP** | The same core mitigation features, but **without** Rapid Response, cost protection or WAF discounts |

- DDoS Protection works at **layers 3 and 4** (network). For **layer 7** (web application) attacks, add a **Web Application Firewall (WAF)**.

::: warning Correction: "Standard tier"
Older study material says *"Azure DDoS: Standard tier"*. Microsoft **renamed DDoS Protection Standard to Azure DDoS Network Protection** and added a per-IP tier, **DDoS IP Protection**. The free default is now called **infrastructure protection** rather than "Basic". What still holds: the paid tier adds **logging, alerting and telemetry** that the free default doesn't include. Older exam questions may still say "Standard", which means Network Protection.
:::

::: info Keywords
"**free**, **automatic**, protects every Azure service" → **DDoS infrastructure protection**
"**attack telemetry/alerts**, **rapid response team**, **cost protection** for a virtual network" → **DDoS Network Protection**
"protect a **single public IP**, pay per IP" → **DDoS IP Protection**
:::

### Cloud Adoption Framework (CAF)

The **Microsoft Cloud Adoption Framework for Azure** is **guidance** (documentation, best practices and tools) designed to help you **create and implement the business and technology strategies** needed to succeed in the cloud. It isn't a service you deploy. Its **Govern** methodology covers how to set up cloud governance.

::: warning Correction: the "five disciplines of cloud governance" have been replaced
Some courses still teach the **five disciplines of cloud governance**. These were the **older** CAF governance model:
1. **Cost Management**: control and optimize spend
2. **Security Baseline**: ensure security requirements are met consistently
3. **Resource Consistency**: consistent resource configuration and operations
4. **Identity Baseline**: consistent identity and access
5. **Deployment Acceleration**: consistent deployments through templates and automation

**Microsoft has since rewritten the Govern methodology** as a five-**step** cycle instead: **(1) build a cloud governance team → (2) assess cloud risks → (3) document cloud governance policies → (4) enforce the policies → (5) monitor compliance.** Steps 2–5 repeat continuously. It covers governance areas such as security, regulatory compliance, operations, cost management, data, resource management and AI.

CAF isn't named in the current AZ-900 skills outline, so a deep CAF question is unlikely. If you do see one: **CAF = guidance and best practices for adopting the cloud**, and governance = **guardrails**.
:::

## Manageability

Microsoft defines **two types** of manageability. This is a favourite exam distinction.

### Management of the cloud

**Managing your cloud resources** themselves. In the cloud you can:

- **automatically scale** resource deployment based on need
- **deploy resources from a preconfigured template**, with no manual configuration
- **monitor the health** of resources and **automatically replace failing resources**
- receive **automatic alerts** based on configured metrics, so you know about performance in real time

### Management in the cloud

**How** you manage your cloud environment and resources:

- through a **web portal** (the Azure portal)
- using a **command line interface** (Azure CLI, also in Azure Cloud Shell)
- using **APIs** (REST APIs, SDKs)
- using **PowerShell** (Azure PowerShell)

| | Management **of** the cloud | Management **in** the cloud |
|---|---|---|
| Answers | **What** happens to resources (automatically) | **Through which tool** you manage |
| Examples | Autoscale, templates, health monitoring with auto-replace, alerts | Portal, CLI, APIs, PowerShell |

::: tip Remember
A handy way to frame it: manageability has **two aspects, WHAT and HOW**.
- **OF = WHAT the cloud does FOR you** (scale, template, heal, alert).
- **IN = HOW you manage it**: where you click or type (portal, CLI, API, PowerShell).
:::

## Exam traps

::: danger EXAM TRAP: the SLA direction
Higher SLA % = **less** downtime. 99.99% (~4.3 min/month) is **better** than 99.95% (~21.6 min/month).
:::

::: danger EXAM TRAP: "scale up" vs "scale out"
Bigger VM = **up** (vertical). More VMs = **out** (horizontal). "Scale out by adding RAM" is wrong.
:::

::: danger EXAM TRAP: high availability vs reliability
Both deal with failures. **HA** = staying up, measured by an **SLA/uptime**. **Reliability** = **recovering** from failures and continuing to function, thanks to the **decentralized, multi-region** design. Pick by the keyword: *uptime/SLA* → HA; *recover/regions* → reliability.
:::

::: danger EXAM TRAP: automatic replacement of failing resources
That's **management of the cloud** (manageability), even though it sounds like reliability. If the answer options include "manageability" and the stem lists *autoscale, templates, health monitoring, alerts*, choose **manageability**.
:::

## Quick self-check

1. Allowed downtime per 30-day month at 99.9%? → *43.2 minutes (≈43.8 for an average month)*
2. App Service (99.95%) + SQL Database (99.99%), both required. Composite SLA? → *≈99.94%*
3. Adding RAM to a VM is…? → *Vertical scaling (scale up)*
4. Automatically adding and removing VMs as traffic changes is…? → *Elasticity / autoscale (horizontal scaling)*
5. "If one region fails, others keep running" is which benefit? → *Reliability*
6. The pricing calculator supports which kind of predictability? → *Cost predictability*
7. Managing Azure with PowerShell is management ___ the cloud. → *IN*
8. You want maximum security control, including OS patching. Which service type? → *IaaS*

Want more? Head to the [Drill](/exam/drill?topic=benefits).
