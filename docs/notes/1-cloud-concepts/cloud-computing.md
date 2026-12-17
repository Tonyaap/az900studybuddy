---
title: Cloud computing
order: 1
outline: deep
---

# Cloud computing

> **Skills outline:** *Describe cloud computing* (Domain 1, Describe cloud concepts, 25–30%)
> - Define cloud computing
> - Describe the shared responsibility model
> - Define cloud models, including public, private, and hybrid
> - Identify appropriate use cases for each cloud model
> - Describe the consumption-based model
> - Compare cloud pricing models
> - Describe serverless

## What is cloud computing

Microsoft's definition: **cloud computing is the delivery of computing services over the internet.**

- **Computing services** include the common IT infrastructure: **virtual machines, storage, databases and networking**.
- Cloud services also go **beyond** traditional IT: **Internet of Things (IoT), machine learning (ML) and artificial intelligence (AI)**.
- Because the services come over the internet, you **aren't constrained by physical infrastructure**. To grow fast, you don't wait to build a new datacenter. You expand your footprint in the cloud.
- Infrastructure planning changes from **long procurement cycles** to **on-demand provisioning**. Teams can test faster, recover faster and adapt capacity as requirements change.
- **Global reach:** you can place services closer to users without building your own datacenters around the world.

::: info Keywords
"delivery of computing services **over the internet**", "**on-demand**", "rent instead of buy", "no need to build a new datacenter" → **cloud computing**
:::

## Shared responsibility model

The shared responsibility model describes **who is responsible for what** once you move to the cloud. Responsibility is **shared** between the **cloud provider** (Microsoft) and the **consumer** (you).

### On-premises vs cloud

| | On-premises datacenter | Cloud |
|---|---|---|
| Physical space, power, cooling, physical security | **You** | **Cloud provider** |
| Servers (maintain or replace if they fail) | **You** | **Cloud provider** |
| Patching and versions of everything | **You** | **Depends on IaaS / PaaS / SaaS** |
| Your data, devices, accounts and identities | **You** | **Still you** |

- **On-premises: you are responsible for everything.**
- In the cloud, the provider takes the **physical** layers. Microsoft's reasoning is simple: you aren't co-located with the datacenter, so it makes no sense for you to own those responsibilities.
- You keep your **data** ("you wouldn't want the cloud provider to be able to read your information") and **access security** (only give access to those who need it).
- **Why the cloud is often *more* secure:** the **commodity responsibilities** move to the provider. These are physical security, hardware, power, the physical network, and in PaaS/SaaS also OS patching. Microsoft handles them at huge scale with dedicated security teams. You put your effort into what only you can protect: **your data, identities and access**.

::: tip Remember: fill in the IaaS / PaaS / SaaS lines
The short version:
- **On-prem:** you own **everything**.
- **IaaS:** Microsoft owns the **physical** layers; you own everything **from the OS up**.
- **PaaS:** Microsoft also owns the **OS** (and runtime); you own **apps and data**, and identity is **shared**.
- **SaaS:** Microsoft owns the **app** too; you still own **data, devices, accounts** (and share identity).

The more "aaS" letters move to the right, the less you manage. The full table is linked below.
:::

### What always stays with you

Whatever the service type, **the customer is always responsible for**:

- the **information and data** stored in the cloud
- the **devices** allowed to connect to your cloud (phones, computers…)
- the **accounts and identities** of the people, services and devices in your environment

### What Microsoft always owns

The **cloud provider is always responsible for**:

- the **physical datacenter**
- the **physical network**
- the **physical hosts**

### What depends on the service type

The service type decides who owns **operating systems, network controls, applications, and identity and access (identity and directory infrastructure)**.

- **IaaS** places the **most** responsibility on the consumer.
- **SaaS** places the **most** responsibility on the provider.
- **PaaS** sits in the middle; Microsoft describes it as distributing responsibility **evenly**.
- **Identity and access is shared in PaaS and SaaS**: you manage your own users, roles and policies, while the provider runs the authentication platform (such as **Microsoft Entra ID**, formerly Azure AD).

👉 The full layer-by-layer table (On-prem / IaaS / PaaS / SaaS) is on the service types page: [The one-picture summary](./service-types#the-one-picture-summary).

::: danger EXAM TRAP: same software, different owner
A **cloud SQL database** (Azure SQL Database, PaaS): the provider maintains the database engine; **you** are still responsible for the data you put in it.
**SQL Server installed on a VM you deployed** (IaaS): **you** are responsible for the database **patches and updates** *and* for the data.
:::

::: danger EXAM TRAP: "Microsoft stores it, so it must be shared"
- **Your data is always yours, even in SaaS.** Microsoft protects the datacenter and servers your Microsoft 365 files sit on. *What* you store, who you share it with, and what happens if someone deletes or overshares it are **your** responsibility.
- **"Responsible for data" isn't "to blame for everything".** If Microsoft's hardware fails, that's the *physical hosts* row, which is Microsoft's. Microsoft uses "responsibility" *"in a governance sense: who is expected to configure, operate, and monitor each control"*. The *data* row covers the data itself: content, access, classification and protection choices. On the exam, "data" → **customer**.
- **"Shared" only applies to the middle rows** (applications, network controls, identity and access) in PaaS and SaaS. **The operating system under a PaaS service (App Service, Azure SQL Database) is Microsoft's alone.** You never see or patch it.
- Microsoft's newer general security page (August 2026) shows *client devices* as shared in SaaS. The AZ-900 course says devices are **always yours**, so answer with the course.
:::

## Cloud models

A **cloud model** (also called a **deployment model**) defines **where** the cloud resources are deployed and **who** can use them. Microsoft names **three main models: public, private and hybrid**, plus multi-cloud as a fourth, increasingly common scenario.

::: warning Don't mix up the two lists
- **Cloud models** (deployment): public, private, hybrid (+ multi-cloud).
- **Cloud service types**: IaaS, PaaS, SaaS.

"A private cloud" is never an answer to "which **service type**…", and "PaaS" is never an answer to "which **cloud model**…".
:::

<div class="sb-diagram">
  <div class="cards4">
    <div class="box sub"><div class="lbl">🌐 Public</div><div class="an">The provider's datacenter, shared by many customers</div><div class="chips"><span class="chip">🏢 Tenant A</span><span class="chip">🏪 Tenant B</span><span class="chip">🏥 Tenant C</span></div><div class="ex">Anyone can buy · pay-as-you-go · <strong>scale</strong></div></div>
    <div class="box mg"><div class="lbl">🏰 Private</div><div class="an">One organization only, on-site <strong>or</strong> hosted by a third party</div><div class="chips"><span class="chip">🏢 Only you</span></div><div class="ex"><strong>Control</strong>: legacy, compliance</div></div>
    <div class="box rg"><div class="lbl">🔀 Hybrid</div><div class="an">Private and public, <strong>connected</strong></div><div class="chips"><span class="chip">🏰 Private</span><span class="chip">⇄</span><span class="chip">🌐 Public</span></div><div class="ex">The <strong>right location</strong> for each app · bursting</div></div>
    <div class="box"><div class="lbl">☁️☁️ Multi-cloud</div><div class="an">Two or more <strong>public</strong> providers</div><div class="chips"><span class="chip">☁️ Azure</span><span class="chip">+</span><span class="chip">☁️ Another provider</span></div><div class="ex">Best features of each · migrating between providers</div></div>
  </div>
  <div class="note">Private is about <strong>who</strong> uses it (one organization), not <strong>where</strong> it is. Hybrid needs a <strong>private</strong> side; multi-cloud doesn't.</div>
</div>

### Public cloud

- **Built, controlled and maintained by a third-party cloud provider** (for example Microsoft Azure).
- **Anyone** who wants to purchase cloud services can access and use the resources. **General public availability is the key difference from a private cloud.**
- Resources from many customers (tenants) share the provider's infrastructure, logically isolated from each other.
- **Why choose it**: you **skip building your own datacenter**. You get **scalability**, **agility** (deploy in minutes), **pay-as-you-go** billing, **no hardware maintenance**, and you need **fewer specialist infrastructure skills**.

::: warning Correction: "no maintenance"
You'll often read that public cloud means **"no maintenance"**. More precisely, it means **no *hardware/datacenter* maintenance**. What *you* still maintain depends on the service type: with **IaaS** you still patch and maintain the **OS and apps** on your VMs. Only with PaaS/SaaS does Microsoft take over OS patching. An exam statement like "with a public cloud you never have to patch anything" is **No**.
:::

### Private cloud

- A cloud environment **used by a single entity** (one organization).
- It evolved from the traditional datacenter: IT services are delivered over a network, but resources are **dedicated to one organization**.
- **Greater control** for your IT team, but **greater cost** and fewer of the benefits of a public cloud.
- **It can be hosted in your own on-site datacenter, OR in a dedicated offsite datacenter, potentially even by a third party.**
- **Use it when you need more control.** Its main advantages: **legacy support, control and compliance**.

::: danger EXAM TRAP: "private" ≠ "on-premises"
A private cloud is defined by **who uses it (a single organization)**, not by **where it sits**. A dedicated environment in a third party's facility that only your company uses is still a **private cloud**.
:::

### Hybrid cloud

- Uses **both public and private clouds in an inter-connected environment**.
- Lets a private cloud **surge** into the public cloud for **increased, temporary demand** (often called *cloud bursting*).
- Can add **an extra layer of security**: you choose which services stay in the private cloud and which go to the public cloud.
- **Most flexibility**: you decide where each application runs, and you control security, compliance and legal requirements. In short: **run each app in the right location**.
- Advantages: flexibility in **legacy, compliance and scalability** scenarios. Keep the legacy or regulated part private, and burst or scale in the public part.

::: tip Remember: one keyword per model
**Public = scale & pay-as-you-go** · **Private = control (legacy, compliance)** · **Hybrid = the right location for each app (flexibility)**
:::

### Multi-cloud

- You use **multiple public cloud providers** (for example, Azure and another provider).
- Why: you use different features from different providers, or you're **migrating** from one provider to another.
- You must **manage resources and security in both (or more) environments**.

::: danger EXAM TRAP: hybrid vs multi-cloud
- **Hybrid** = **public + private** (on-premises or hosted), connected.
- **Multi-cloud** = **two or more public cloud providers**.
- A company using Azure and another public cloud with **no** private cloud is **multi-cloud, not hybrid**.
:::

### Azure Arc and Azure VMware Solution

| Tool | What it does | Typical exam scenario |
|---|---|---|
| **Azure Arc** | A set of technologies that lets you **manage your cloud environment** from Azure, whether it's **Azure only, a private cloud in your datacenter, a hybrid configuration, or a multi-cloud environment** running on several providers at once. Resources outside Azure get projected into Azure Resource Manager so you can govern them with Azure tools. | "Manage servers / Kubernetes / databases **on-premises and in other clouds** from **one place** in Azure", "apply Azure Policy to non-Azure servers" |
| **Azure VMware Solution** | Run your **VMware workloads in Azure** with seamless integration and scalability. | "We already run **VMware** in a private cloud and want to move to a public or hybrid cloud **without re-platforming**" |

::: info Keywords
"single control plane for **on-premises + multiple clouds**" → **Azure Arc**
"existing **VMware** environment / vSphere skills → Azure" → **Azure VMware Solution**
:::

### Comparison of cloud models

This table follows Microsoft Learn's comparison, with multi-cloud added:

| | **Public cloud** | **Private cloud** | **Hybrid cloud** | **Multi-cloud** |
|---|---|---|---|---|
| Who uses it | Anyone can buy it (multiple tenants) | **A single organization** | Your org: private + public, connected | Your org, across **2+ public providers** |
| Where it lives | Provider's datacenters | **On-site OR offsite** (even a third party) | Both | Several providers' datacenters |
| Upfront cost (CapEx) | **No CapEx to scale up** | **Hardware must be purchased** for startup and maintenance | Some (for the private part) | No |
| Control | You **don't** have complete control over resources and security | **Complete control** over resources and security | You decide where apps run; you control security, compliance and legal requirements | You manage resources and security in each provider |
| Hardware maintenance | Provider | **You** are responsible for hardware maintenance and updates | Split | Providers |
| Billing | **Pay only for what you use** | You pay for the capacity you own | Mixed | Per provider |
| Agility | Apps can be **quickly provisioned and deprovisioned** | Slower (you buy hardware) | **Most flexibility** | Flexible, but more complex |
| Data isolation | Shared infrastructure, logically isolated | **Data isn't co-located with other tenants' data** | Keep sensitive data private | Varies |

### Use cases for each cloud model

| Model | Choose it when… |
|---|---|
| **Public** | You want no upfront costs, fast provisioning, pay-per-use, and you don't need full control of the hardware. Examples: a startup, a new web app, unpredictable or seasonal workloads, dev/test. |
| **Private** | You need **complete control** of resources and security, you have strict isolation requirements (data not co-located with other tenants), or you've already invested heavily in your own datacenter. |
| **Hybrid** | You must keep some data or apps **on-premises** (regulation, data sovereignty, legacy systems, latency) but want the cloud for **burst capacity**, new apps, backup or DR. You want the **most flexibility**. |
| **Multi-cloud** | You want specific features from different providers, you're **migrating between providers**, or you want to avoid depending on a single vendor. |

::: info Keywords
"**anyone** can purchase", "**no CapEx**", "pay only for what you use" → **public**
"**single organization**", "**complete control**", "data not co-located with other tenants", "must buy hardware" → **private**
"**on-premises + Azure** connected", "**surge** / burst for temporary demand", "keep sensitive data on-prem", "**most flexibility**" → **hybrid**
"**two or more public cloud providers**" → **multi-cloud**
:::

## Consumption-based model

Cloud computing runs on a **consumption-based model**: **you pay for the IT resources you use, and nothing more.** You rent compute and storage instead of buying and maintaining a datacenter, and you **release** the resources when you're done.

Microsoft lists **four benefits** of the consumption-based model:

1. **No upfront costs** for hardware or datacenter infrastructure.
2. **No need to purchase and manage capacity that may go underutilized.**
3. The ability to **add resources when demand increases**.
4. The ability to **release resources when demand decreases**.

**"Pay for what you use" means paying per unit**, for example:

| You pay per… | Example |
|---|---|
| **Unit of time** | VM compute billed per second/minute/hour while it runs |
| **Capacity** | Size of a provisioned database or VM |
| **Storage** | GB stored per month in Blob Storage |
| **Execution / transaction** | Azure Functions executions, storage transactions, Logic Apps actions |

**Capacity planning, traditional vs cloud:**

| Traditional datacenter | Cloud |
|---|---|
| You estimate future needs **in advance** | You adjust resources to match **actual** demand |
| **Overestimate** → you pay for idle infrastructure | Pay only for what you use, not for idle capacity |
| **Underestimate** → performance suffers, and fixing it means ordering, installing and provisioning hardware, power and cooling | **Scale out** at peak, **scale back in** when traffic drops |

### CapEx vs OpEx

| | **Capital expenditure (CapEx)** | **Operational expenditure (OpEx)** |
|---|---|---|
| Definition | **Up-front spending on physical infrastructure** | **Ongoing spending on services over time** |
| Examples | Buying servers, network hardware, storage arrays, datacenter space, a new building | Azure VM hours, storage per GB per month, a Microsoft 365 per-user subscription, bandwidth |
| Payment | Large, one-time, paid **before** you use it | Paid **as you consume**, usually monthly |
| Ownership | You own a physical asset whose value depreciates over time | You own nothing; you rent |
| Capacity | Buy for your **predicted peak** | Match **actual demand** |
| Typical model | On-premises, private cloud | **Public cloud** |
| Tax treatment *(older material, not in the current course: skip)* | Deducted **over time** (depreciation) | Deducted in the **same year** you spend it |

**Cloud computing is classified as an operational expense (OpEx)** because you pay for cloud services as you consume them. In short: CapEx = **physical infrastructure up front** (legacy on-prem datacenters); OpEx = **spend now, billed as you go** (public cloud consumption).

<div class="sb-diagram">
  <div class="cols2">
    <div><div class="cap">🏗️ CapEx: spending per month (on-premises)</div><div class="minichart"><span class="acc" style="height:100%"></span><span class="acc" style="height:3%"></span><span class="acc" style="height:3%"></span><span class="acc" style="height:3%"></span><span class="acc" style="height:3%"></span><span class="acc" style="height:3%"></span><span class="acc" style="height:3%"></span><span class="acc" style="height:3%"></span><span class="acc" style="height:3%"></span><span class="acc" style="height:3%"></span><span class="acc" style="height:3%"></span><span class="acc" style="height:3%"></span></div><div class="axis"><span>month 1</span><span>month 12</span></div><div class="note">One big payment <strong>up front</strong> for servers sized for the <strong>predicted peak</strong>, then small running costs. Paid even in quiet months.</div></div>
    <div><div class="cap">☁️ OpEx: spending per month (public cloud)</div><div class="minichart"><span style="height:18%"></span><span style="height:20%"></span><span style="height:22%"></span><span style="height:21%"></span><span style="height:26%"></span><span style="height:48%"></span><span style="height:52%"></span><span style="height:30%"></span><span style="height:24%"></span><span style="height:22%"></span><span style="height:27%"></span><span style="height:40%"></span></div><div class="axis"><span>month 1</span><span>month 12</span></div><div class="note">No up-front cost. The bill <strong>follows actual usage</strong>: higher in busy months, lower in quiet ones.</div></div>
  </div>
  <div class="note">Illustrative, not real prices.</div>
</div>

### Economies of scale

**Economies of scale: the ability to do things more efficiently, or at a lower cost per unit, when operating at a larger scale.**

- Cloud providers like Microsoft buy hardware, power and bandwidth in **enormous volumes**, and run datacenters with heavy automation, so their **cost per unit** is far lower than a single company's.
- They **pass part of those savings on** to customers as lower prices, and Azure prices have historically dropped over time.
- This is one reason the cloud can be **cost-effective** compared with running your own datacenter.

::: info Keywords
"**lower cost per unit** because of large scale", "provider buys in bulk and passes on savings" → **economies of scale**
:::

::: tip Remember
**CapEx = Cash up front, for a Capital asset.**
**OpEx = Operate as you go, pay per use.** Public cloud = OpEx.
:::

::: danger EXAM TRAP: "which statement about the consumption-based model is NOT true?"
These are **false**, so watch for them:
- "You must buy enough capacity for your highest expected peak." (That's the traditional model.)
- "You pay a fixed amount regardless of usage."
- "You pay for resources even after you release them."
- "Cloud computing is a capital expenditure."
:::

## Cloud pricing models

Microsoft Learn: cloud providers use a **pay-as-you-go** pricing model. You pay only for what you consume, which helps you:
1. **Plan and manage operating costs**
2. **Run infrastructure more efficiently**
3. **Scale as workload needs change**

The provider maintains the underlying infrastructure (power, cooling, hardware, networking), so you focus on business problems.

### Consumption-based vs fixed-price

The basic comparison is **variable** pricing versus **committed** pricing:

| | **Consumption-based** (pay-as-you-go) | **Fixed-price** (commitment) |
|---|---|---|
| You pay | **Only for what you use** (per time, capacity, storage, execution) | A set amount for resources **whether you use them or not** |
| Main benefit | **Flexibility**, no waste on idle capacity, no commitment | **Predictable costs** (the bill is known in advance), often a lower unit price |
| Risk | The bill varies with usage | You pay for unused capacity if you over-commit |
| Azure examples | Pay-as-you-go VMs, Functions per execution, storage per GB | **Reservations**, savings plans (a fixed hourly commitment), fixed monthly SaaS licenses |

::: danger EXAM TRAP: "predictable" ≠ "fixed-price only"
Fixed-price gives the **most** predictable bill. But consumption-based pricing is still **forecastable** with Cost Management and the pricing calculator (that's *cost predictability*, a cloud benefit). If a question asks which model means "**you pay only for what you use**", the answer is **consumption-based**, never fixed-price.
:::

Pay-as-you-go is the **default**. Every other option trades **a commitment or a limitation** for a **lower price**.

| Pricing model | How it works | Commitment | Max savings vs pay-as-you-go | Best for |
|---|---|---|---|---|
| **Pay-as-you-go** | Pay per unit consumed (compute time, GB stored, transactions…). Start and stop anytime. | **None** | (baseline) | Short-term, unpredictable or new workloads, dev/test, proofs of concept |
| **Azure Reservations** (reserved instances) | Commit to a **specific resource** (SKU, region, scope) for **1 or 3 years**. The discount is applied automatically, **hourly**, to matching resources. | **1-year or 3-year** | **Up to 72%** | **Stable, predictable, always-on** usage (e.g. 24/7 VMs of a known size) |
| **Azure savings plan for compute** | Commit to a **fixed spend per hour ($/hour)** for **1 or 3 years**. The discount applies automatically across **eligible compute services and regions**. Usage above the commitment is billed at pay-as-you-go rates; unused commitment in an hour **expires**. | **1-year or 3-year** | **Up to 65%** | **Dynamic** compute that changes size, region or service over time |
| **Azure Spot Virtual Machines** | Use Azure's **unused capacity** at a deep discount. Azure **evicts** the VM, with **30 seconds' notice**, when it needs the capacity back (or the price exceeds your max). **No SLA.** | None | **Up to 90%** | Interruptible work: **batch jobs, dev/test, large compute workloads** |
| **Azure Hybrid Benefit** | **Reuse on-premises licenses** (Windows Server, SQL Server) that have **active Software Assurance or qualifying subscription licenses**. A Windows VM is then billed at the **base compute rate (= the Linux rate)**. It also applies to Red Hat and SUSE Linux subscriptions. | Your existing licenses | Removes the license cost | Migrating Windows Server or SQL Server workloads you already license |
| **Consumption / serverless billing** | Pay **per execution and per the resources consumed while code runs**; idle costs nothing (scale to zero). E.g. **Azure Functions** (Flex Consumption plan), **Logic Apps** Consumption (pay-per-execution). | None | n/a | Event-driven, spiky or infrequent code |

Details worth knowing for harder questions:

- **Reservations:** you can pay **up front or monthly, at the same total cost**. A reservation is **a billing discount only**; it doesn't change the runtime state of your resources. A VM reservation covers **compute only**, **not** the Windows license, networking or storage (cover the license with **Azure Hybrid Benefit**). You can **exchange** a reservation, and refunds are capped at **USD 50,000 in a rolling 12-month window**.
- **Savings plan for compute** covers infrastructure costs for services such as Azure **Virtual Machines, App Service, Functions Premium plan, Container Instances, Dedicated Host, Container Apps** and **Spring Apps Enterprise**. It doesn't cover software, networking or storage. It **can't be canceled or refunded**. (There is now also a separate **savings plan for databases**.)
- **Reservation vs savings plan:** reservations give **deeper discounts** but lock in **a specific resource, size and region**. Savings plans give **flexibility** across services and regions.
- **Azure Hybrid Benefit + reservation** can be combined: the reservation discounts the **compute**, and Hybrid Benefit removes the **license** cost.

::: info Keywords
"**no commitment**", "unpredictable", "short-term" → **pay-as-you-go**
"**same VM size, same region, 24/7 for 3 years**" → **Reservations**
"commit to **an hourly spend**", "workloads **change** across services/regions" → **savings plan for compute**
"**can tolerate interruptions**", "lowest cost", "batch" → **Spot VMs**
"**existing Windows Server / SQL Server licenses with Software Assurance**" → **Azure Hybrid Benefit**
"**pay only when code runs**", "per execution" → **serverless (Functions / Logic Apps)**
:::

::: danger EXAM TRAP: Spot VMs for production
Spot VMs have **no SLA** and can be evicted at any time with 30 seconds' notice. They're **never** the answer for "must always be available" workloads, however cheap they are.
:::

## Serverless

**Serverless computing**: the cloud provider **automatically provisions, scales and manages the infrastructure** needed to run your code. You focus on business logic.

- **There are still servers.** "Serverless" means that provisioning and managing them is **invisible to you**.
- **Event-driven:** code runs **only when a trigger fires**: an HTTP request, a timer, a file upload to Blob Storage, a queue message, a database change…
- **Pay per execution**: you're billed for the resources consumed **while the code runs**. With nothing running, the cost can drop to (near) zero, because it **scales to zero**.
- **Automatic scaling**: from zero up to many instances, with no capacity planning.
- **No server management**: no OS, no patching, no VM sizing.
- **Ephemeral**: an instance runs only for as long as it's needed to handle the event, then goes away.

::: warning Correction: who allocates the servers, and is it always stateless?
A common summary goes: *"Serverless: allocation and provisioning of servers (pay-as-you-go), stateless, ephemeral, capable of being triggered."* Two fixes:
1. **The cloud provider** does the allocation and provisioning of servers, **not you**. That's the whole point. If a statement says *"with serverless you provision the servers yourself"*, the answer is **No**.
2. **"Stateless" is the default, not a rule.** Azure Functions are **stateless by default**, but **Durable Functions** keep state between steps, and Logic Apps also offers **stateful** workflows. Say "*typically* stateless".

The rest is right: **pay-as-you-go**, **ephemeral** and **event-triggered**.
:::

::: tip Remember: serverless = "TEPS"
**T**riggered by events · **E**phemeral · **P**ay per execution · **S**tateless *by default* (and the provider runs the servers).
:::

| Azure serverless service | What it is | Pick it when… |
|---|---|---|
| **Azure Functions** | **Code-first** serverless compute: you write a function (C#, Java, JavaScript, PowerShell, Python…) and bind it to a trigger. **Flex Consumption** is now the recommended plan (the original Consumption plan is legacy). | "Run **code** when an event happens", "resize an image when a file is uploaded", "process queue messages", "scheduled clean-up job" |
| **Azure Logic Apps** | **Designer-first, low-code/no-code workflows** to **schedule, automate and orchestrate** tasks, business processes and workflows. You pick from a gallery of **1,400+ prebuilt connectors** for Microsoft and third-party services (Office 365, SharePoint, Salesforce, SAP…) and chain them visually. The **Consumption** plan is **pay-per-execution**. | "**Automate a business process / workflow** across services with **little or no code**", "**connectors**", "**orchestrate**" |
| **Azure Event Grid** | A fully managed **publish-subscribe event routing** service. It **pushes** events from sources to handlers. Pay per operation (**pay per use**). | "**React to events**", "**push** events to subscribers", "**pub/sub**", "**avoid polling**" |

::: tip Remember: serverless word association
**Serverless → Functions, Logic Apps, Event Grid.**
- **Functions** = **code** that runs on an event.
- **Logic Apps** = **workflow** made of **connectors**, little or no code.
- **Event Grid** = the **router** that **pushes** events to them.
:::

Microsoft's classic definition of **Functions**: an **event-driven, compute-on-demand** experience that extends the existing Azure application platform, with code triggered by events in **Azure, third-party services and on-premises systems**.

::: warning Correction: Functions billing "per execution"
You'll often read that Functions *"enables billing per execution"*. That's true **only on the serverless plans**: **Flex Consumption** (recommended) and the legacy **Consumption** plan. You can also host Functions on a **Premium** plan (always-warm instances, billed per core-second and memory) or a **Dedicated / App Service plan** (normal App Service rates, billed whether or not code runs). On the exam, "Azure Functions" with no plan named means the **serverless, pay-per-execution** model.
:::

### Azure Event Grid

Event Grid connects **event sources** to **event handlers** using a **publish-subscribe (pub/sub)** model:

<div class="sb-diagram">
  <div class="mon3">
    <div class="box"><div class="lbl">📣 Event sources <small>publishers</small></div>
      <div class="chips"><span class="chip">🗄️ Blob Storage: file uploaded</span><span class="chip">🗂️ Resource groups / subscriptions: resource created or deleted</span><span class="chip">📡 Event Hubs, IoT Hub</span><span class="chip">🧩 Your own apps (custom events)</span></div>
    </div>
    <div class="ca-arrow">➜</div>
    <div class="box sub"><div class="lbl">⚡ Event Grid</div>
      <div class="chips"><span class="chip">topics</span><span class="chip">event subscriptions: filter &amp; route</span></div>
      <div class="note"><strong>PUSHES</strong> each event to the handler. Nobody polls.</div>
    </div>
    <div class="ca-arrow">➜</div>
    <div class="box rg"><div class="lbl">⚙️ Event handlers <small>subscribers</small></div>
      <div class="chips"><span class="chip">Azure Functions</span><span class="chip">Logic Apps</span><span class="chip">Webhooks (any HTTP endpoint)</span><span class="chip">Event Hubs, Service Bus</span><span class="chip">Storage queues, Automation</span></div>
    </div>
  </div>
</div>

- Once you create an **event subscription**, Event Grid **PUSHES** each event to the configured destination (handler). The handler **reacts** to the event.
- This **push** model replaces inefficient **polling (pull)**. Nobody has to keep asking "has anything changed yet?", which matters for serverless architectures where code should run **only** when something happens.
- Built-in reliability: push delivery **retries for up to 24 hours** with exponential backoff.
- **Pay per use** (per operation), just like Functions.

::: info Keywords
"**push** events", "**publish-subscribe** / **pub/sub**", "route events from Azure services to handlers", "**react** to a resource or blob change without **polling**" → **Azure Event Grid**
:::

::: warning Watch out: Event Grid can also pull now
Since 2023, Event Grid **namespace topics** also support **pull delivery** (and MQTT for IoT). The rule of thumb still holds for the exam, though: **"push" in the question → Event Grid**.
:::

::: danger EXAM TRAP: Event Grid vs Event Hubs vs Service Bus
These three names get mixed up:
- **Event Grid**: routes **discrete events** ("this blob was created") and **pushes** them to handlers. The **reactive** one.
- **Event Hubs**: ingests **big-data streams and telemetry** (millions of events per second). The **streaming** one.
- **Service Bus**: **enterprise messaging** with queues and topics for orders and transactions. The **message broker** one.
:::

### Serverless vs PaaS

On the exam, serverless counts as **PaaS-style** when you're asked for the **service type** (see [the service types trap](./service-types#exam-traps)). **What they share:** developers write code, and **nobody manages servers**. What sets serverless apart from a "classic" PaaS app such as App Service is **control**, **scaling** and **billing**:

| | Classic PaaS (e.g. App Service web app) | Serverless (e.g. Azure Functions, Logic Apps Consumption) |
|---|---|---|
| Who manages the OS / runtime | Microsoft | Microsoft |
| **Control over the deployment environment** | **More** (choose the plan, instance size and count, deployment slots…) | **Less** (the platform decides) |
| What you deploy | A whole application | A **function** or **workflow** triggered by events |
| How it runs | **Always on** (the App Service plan runs whether or not anyone calls it) | Code **only executes when invoked** (triggered) |
| Scaling | You must **configure** autoscale (or pick an instance count); new instances **take a while to spin up** | **Automatic**, including **to zero** |
| Billing | Per **App Service plan instance** for as long as it runs, even when idle | Per **execution / resource consumption** |

::: tip Remember
**PaaS = more control, you configure scaling.** **Serverless = less control, scales by itself, runs only when invoked.**
:::

::: warning Watch out: serverless has its own start-up delay
You'll sometimes read that PaaS apps "take a while to spin up". That's about **scaling out** new instances. Serverless has a **cold start** instead: after scaling to zero, the **first** request after an idle period can be slower. Flex Consumption and Premium plans reduce this with always-ready instances. That's beyond AZ-900, but it means you shouldn't pick "serverless is always faster to respond" if you see it.
:::

::: danger EXAM TRAP: "serverless means no servers"
False. Servers run your code; you just never see or manage them. Any statement that says "there are no servers" or "serverless is a cloud deployment model" is **No**.
:::

## Exam traps

::: danger EXAM TRAP: private cloud location
A private cloud **can** be hosted by a **third party** offsite. "Private" means **single organization**, not "in my building".
:::

::: danger EXAM TRAP: hybrid needs a private side
Hybrid = **public + private**. Two public providers without a private cloud = **multi-cloud**.
:::

::: danger EXAM TRAP: reservation vs savings plan
"Specific VM size in a specific region, steady usage" → **reservation** (deeper discount).
"Usage moves between VM sizes, regions **or services**" → **savings plan for compute**.
:::

::: danger EXAM TRAP: OpEx doesn't mean cheaper
OpEx describes **how** you pay (as you go), not **how much**. A badly managed cloud can cost more than on-premises. The exam tests the *classification*, not the bill.
:::

::: danger EXAM TRAP: data is always yours
In **every** model (on-premises, IaaS, PaaS, SaaS), **information and data, devices, and accounts and identities** stay with the customer.
:::

## Quick self-check

1. A company uses one dedicated cloud environment hosted by a third-party provider for its use only. Which cloud model is this? → *Private cloud*
2. A company uses Azure and another public provider, with no on-premises infrastructure. → *Multi-cloud (not hybrid)*
3. You need to manage on-premises and other-cloud servers from Azure. → *Azure Arc*
4. Is cloud computing CapEx or OpEx? → *OpEx: you pay as you consume*
5. VMs run 24/7 at a fixed size for 3 years. Which pricing model gives the biggest discount? → *A 3-year reservation*
6. A batch job can be interrupted and must be as cheap as possible. → *Spot VMs (no SLA, 30 seconds' eviction notice)*
7. A workflow should copy email attachments to SharePoint, with no code. → *Logic Apps (serverless)*
8. Are there servers in serverless? → *Yes, but Microsoft manages them invisibly*

Want more? Head to the Drill: [cloud models](/exam/drill?topic=cloud-models), [pricing](/exam/drill?topic=consumption-pricing), [serverless](/exam/drill?topic=serverless), [shared responsibility](/exam/drill?topic=shared-responsibility).
