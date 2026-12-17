---
title: Cloud service types (IaaS · PaaS · SaaS)
order: 3
outline: deep
---

# Cloud service types: IaaS, PaaS, SaaS

> **Skills outline:** *Describe cloud service types* (Domain 1, Describe cloud concepts, 25–30%)
> - Describe infrastructure as a service (IaaS)
> - Describe platform as a service (PaaS)
> - Describe software as a service (SaaS)
> - Identify appropriate use cases for each cloud service type

## The one-picture summary

The three service types differ in **how much you manage versus how much Microsoft manages**. Going from IaaS to PaaS to SaaS, you hand over more responsibility and keep less control.

<div class="sb-diagram">
  <div class="srm">
    <div></div><div class="h">On-prem</div><div class="h">IaaS</div><div class="h">PaaS</div><div class="h">SaaS</div>
    <div class="l">Information & data</div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div>
    <div class="l">Devices</div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div>
    <div class="l">Accounts & identities</div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div>
    <div class="sep"></div>
    <div class="l">Identity & directory infra</div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div><div class="c sh">🤝<span class="t"> Shared</span></div><div class="c sh">🤝<span class="t"> Shared</span></div>
    <div class="l">Applications</div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div><div class="c sh">🤝<span class="t"> Shared</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div>
    <div class="l">Network controls</div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div><div class="c sh">🤝<span class="t"> Shared</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div>
    <div class="l">Operating system</div><div class="c you">🧑<span class="t"> You</span></div><div class="c you">🧑<span class="t"> You</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div>
    <div class="sep"></div>
    <div class="l">Physical hosts</div><div class="c you">🧑<span class="t"> You</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div>
    <div class="l">Physical network</div><div class="c you">🧑<span class="t"> You</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div>
    <div class="l">Physical datacenter</div><div class="c you">🧑<span class="t"> You</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div><div class="c ms">☁️<span class="t"> Microsoft</span></div>
  </div>
  <div class="legend"><span><i class="you"></i>🧑 You (customer)</span><span><i class="sh"></i>🤝 Shared</span><span><i class="ms"></i>☁️ Microsoft</span></div>
  <div class="note">Read it left to right: the <strong>green rises</strong> from the bottom as you move from on-prem to SaaS. The top three rows <strong>never change</strong> (always yours), and from IaaS onward the bottom three are <strong>always Microsoft's</strong>.</div>
</div>

| Layer | On-premises | **IaaS** | **PaaS** | **SaaS** |
|---|:-:|:-:|:-:|:-:|
| Information & data | 🧑 You | 🧑 You | 🧑 You | 🧑 You |
| Devices (mobile & PCs) | 🧑 You | 🧑 You | 🧑 You | 🧑 You |
| Accounts & identities | 🧑 You | 🧑 You | 🧑 You | 🧑 You |
| Identity & directory infrastructure | 🧑 You | 🧑 You | 🤝 Shared | 🤝 Shared |
| Applications | 🧑 You | 🧑 You | 🤝 Shared | ☁️ Microsoft |
| Network controls | 🧑 You | 🧑 You | 🤝 Shared | ☁️ Microsoft |
| Operating system | 🧑 You | 🧑 You | ☁️ Microsoft | ☁️ Microsoft |
| Physical hosts | 🧑 You | ☁️ Microsoft | ☁️ Microsoft | ☁️ Microsoft |
| Physical network | 🧑 You | ☁️ Microsoft | ☁️ Microsoft | ☁️ Microsoft |
| Physical datacenter | 🧑 You | ☁️ Microsoft | ☁️ Microsoft | ☁️ Microsoft |

::: tip Remember
**You ALWAYS own the "DAD" layers: Data, Accounts (and identities), Devices**, whatever the service type.
Microsoft ALWAYS owns the **physical** layers (datacenter, network, hosts).
:::

### The classic stack view (9 layers)

Many courses draw the same idea as a **technology stack**. It looks different, but it tells the same story:

| Layer | On-premises | **IaaS** | **PaaS** | **SaaS** |
|---|:-:|:-:|:-:|:-:|
| Applications | 🧑 You | 🧑 You | 🧑 You | ☁️ Provider *(you configure features)* |
| Data | 🧑 You | 🧑 You | 🧑 You | 🧑 You |
| Runtime | 🧑 You | 🧑 You | ☁️ Provider | ☁️ Provider |
| Middleware | 🧑 You | 🧑 You | ☁️ Provider | ☁️ Provider |
| Operating system | 🧑 You | 🧑 You | ☁️ Provider | ☁️ Provider |
| Virtualization | 🧑 You | ☁️ Provider | ☁️ Provider | ☁️ Provider |
| Servers | 🧑 You | ☁️ Provider | ☁️ Provider | ☁️ Provider |
| Storage | 🧑 You | ☁️ Provider | ☁️ Provider | ☁️ Provider |
| Networking | 🧑 You | ☁️ Provider | ☁️ Provider | ☁️ Provider |

- **On-premises:** 100% yours.
- **IaaS:** you manage **applications, data, runtime, middleware and the OS**.
- **PaaS:** you manage only **applications and data**.
- **SaaS:** you just **configure the features** of the application and look after your data.
- In every model, the cloud service provider supplies the **building blocks (networking, storage, compute)** and manages the **staff, hardware and datacenter**.

The **Microsoft Learn table above** is what the exam is based on. It adds the "always yours" layers (devices, accounts) and the **shared** cells (identity infrastructure; apps and network controls in PaaS). If an answer depends on the difference, go with Microsoft's table.

::: info "CSP" has two meanings
In these notes and most courses, **CSP = Cloud Service Provider** (Microsoft, AWS, Google). In Microsoft's own world, **CSP** also means the **Cloud Solution Provider** program: buying Azure **through a Microsoft partner** that handles billing and support. On the exam, read the context.
:::

## Infrastructure as a Service (IaaS)

IaaS gives you **the most control and the most responsibility**. Microsoft provides the physical hardware, the network and the virtualization layer. **You** look after everything from the operating system up: OS patches, runtime, middleware, apps and data.

- **Examples:** Azure Virtual Machines, Virtual Machine Scale Sets, managed disks, virtual networks. Other clouds' equivalents are **Amazon EC2** and **Google Compute Engine**.
- **Use cases (when to use virtual machines):**
  - **Lift-and-shift migration:** move on-premises servers to the cloud as they are.
  - **Test and development:** easy to **deploy and delete** VMs when you do or don't need them, and you **pay only for what you use**.
  - **Extending your datacenter to the cloud (hybrid):** add VMs to an Azure virtual network connected to on-premises. It's easier and cheaper than buying more on-prem hardware.
  - **Disaster recovery:** an IaaS-based DR approach saves significant cost. Instead of a fully running second datacenter, you get **push-button, automated VM spin-up** (and shutdown) when disaster strikes. Azure Site Recovery is the Azure service for this.
  - Workloads that need **full OS control** or custom software that can't run on PaaS.

::: info Keywords
"**full control** over the operating system", "install custom software on the server", "lift-and-shift", "migrate existing VMs without changes" → **IaaS**
:::

## Platform as a Service (PaaS)

PaaS sits in the middle. Microsoft manages the **operating system, patching, middleware, development tools and runtime**. You manage **your application and your data**. You don't think about OS licences or patching.

- The **customer is responsible for deploying and managing the app**. The **provider** manages the hardware, the OS and the platform's configuration.
- **Examples:** Azure App Service (Web Apps), Azure SQL Database, **Azure API Management**, Azure Functions (serverless), Azure Container Instances, Azure Cosmos DB.
- **Use cases:**

| Use case | What it means | Bottom line |
|---|---|---|
| **Development framework** | Developers **build upon or customize** cloud-based apps using **built-in software components**. Cloud features such as **scalability, high availability and multi-tenant capability are included**, so developers write less code. | **Reduces developer effort and increases solution quality** |
| **Analytics / business intelligence** | Tools provided as a service let organizations **analyze and mine their data**, finding insights and patterns and **predicting outcomes**. This improves forecasting, product design decisions, investment returns and other business decisions. | **Simplifies data analysis and improves business outcomes** |

Overall: you save money and focus on delivering value to your customers instead of running platforms.

::: info Keywords
"developers focus on **code** only", "**no OS patching**", "managed database", "**no server management**" → **PaaS**
:::

## Software as a Service (SaaS)

SaaS is a **complete, finished application** that you rent and use. It gives you the **least control and the least responsibility**. You still own your data, devices and accounts (and share identity responsibility).

- The **provider is responsible for the management, operation and availability** of the service. The **customer just configures the features** they want, and manages their own data and users.
- **Examples:** Microsoft 365 (Outlook, Teams, OneDrive), Dynamics 365, Salesforce, ServiceNow, Confluence (cloud).
- **Use cases:**
  - email and messaging
  - business productivity apps (Office, Confluence)
  - finance and expense tracking
- **Bottom line:** these are **important utility functions that aren't core to the company's purpose**. SaaS lets a company **securely and reliably outsource** them and **focus on revenue generation**.

::: warning Correction: is data "shared" in SaaS?
Some courses list SaaS as *"Applications, Data 'shared'"*. In Microsoft's model, **data is never shared**. It's **always 100% the customer's** responsibility, even in SaaS. The **application** is run by the provider, and you only **configure** it. What *is* shared in SaaS is the **identity & directory infrastructure**: Microsoft runs the sign-in platform (e.g. Entra ID), and you manage your users, roles and policies. An exam statement like "in SaaS, responsibility for data is shared with Microsoft" is **No**.
:::

::: info Keywords
"users **just use** the software", "**no development** or infrastructure", "subscription to an app" → **SaaS**
:::

## Side-by-side comparison

| | IaaS | PaaS | SaaS |
|---|---|---|---|
| **Control** | Most | Medium | Least |
| **Your responsibility** | Most | Medium | Least |
| **Who patches the OS?** | **You** | Microsoft | Microsoft |
| **Typical user** | IT admins | Developers | End users |
| **You manage** (stack view) | Apps, data, runtime, middleware, OS | Apps, data | Feature configuration (+ your data and users) |
| **Azure examples** | VMs, VM Scale Sets | App Service, Azure SQL Database, API Management, Functions | Microsoft 365, Dynamics 365 |
| **Other examples** | Amazon EC2, Google Compute Engine | | Salesforce, ServiceNow |
| **Classic use cases** | Lift-and-shift, test/dev, extend the datacenter, disaster recovery | Development framework, analytics/BI | Email, productivity, finance/expense tracking |
| **Bottom line** | Full control without buying hardware | Less developer effort, better quality | Outsource non-core utility functions |

### An analogy: getting from A to B {#transport-analogy}

<div class="sb-diagram">
  <div class="cards4">
    <div class="box"><div class="lbl">🚗 On-premises</div><div class="an">Your own car: you buy, insure, repair and drive it.</div><div class="chips"><span class="chip">You manage: everything</span></div><div class="ex">Your own servers in your own datacenter</div></div>
    <div class="box sub"><div class="lbl">🔑 IaaS</div><div class="an">A lease car: the company owns and services the car. You still drive, refuel and pick the route.</div><div class="chips"><span class="chip">You: OS, runtime, apps, data</span></div><div class="ex">Azure Virtual Machines</div></div>
    <div class="box sub"><div class="lbl">🚕 PaaS</div><div class="an">A taxi: you only say <em>where</em> to go. The car and the driver are theirs.</div><div class="chips"><span class="chip">You: apps, data</span></div><div class="ex">Azure App Service, Azure SQL Database</div></div>
    <div class="box rg"><div class="lbl">🚌 SaaS</div><div class="an">A bus: fixed route, shared with others. You just get on.</div><div class="chips"><span class="chip">You: settings, users, data</span></div><div class="ex">Microsoft 365 (Outlook, Teams)</div></div>
  </div>
  <div class="note">In every vehicle, <strong>your luggage (data)</strong>, <strong>your ticket (accounts)</strong> and <strong>your phone (devices)</strong> stay your responsibility. Control drops from left to right, and so does the work.</div>
</div>

## Service types across cloud models

Service types (IaaS/PaaS/SaaS) and cloud models (public/private/hybrid) are **two independent axes**. You can combine any service type with any model:

| | Public | Private | Hybrid |
|---|---|---|---|
| **IaaS** | Azure VMs | VMs in your own (or a hosted, dedicated) datacenter | On-prem servers + Azure VMs on a connected virtual network |
| **PaaS** | Azure App Service, Azure SQL Database | A private platform (for example, Azure Stack Hub offering App Service on-premises) | On-prem apps calling Azure SQL Database or Functions |
| **SaaS** | Microsoft 365 | Rare (a vendor app hosted only for you) | On-prem AD synced with Microsoft 365 |

::: warning Watch out: "hybrid cloud includes IaaS at minimum"
Some courses teach this as a rule of thumb, because most real hybrid setups **start** by connecting on-prem networks and servers to Azure **VMs and virtual networks** (IaaS). But it **isn't Microsoft's definition**. Hybrid simply means **public + private, connected**. A hybrid solution can also use PaaS (e.g. on-prem apps with Azure SQL Database). Don't pick "hybrid requires IaaS" in a definition question.
:::

## Exam traps

::: danger EXAM TRAP: "the cloud provider is responsible for my data"
**Never.** In every service type, including SaaS, the **customer** is responsible for **information and data, devices, and accounts/identities**. Any statement saying Microsoft becomes responsible for your data is **No**.
:::

::: danger EXAM TRAP: SQL Server on a VM ≠ Azure SQL Database
- SQL Server installed **on an Azure VM** is **IaaS**: you patch the OS and SQL.
- **Azure SQL Database** is **PaaS**: Microsoft patches it for you.
- Questions often contrast the two.
:::

::: danger EXAM TRAP: Serverless is PaaS-style, not a fourth type on the exam
Azure Functions and Logic Apps are **serverless**. When the exam asks for the service type, serverless counts as **PaaS**: you don't manage servers, and you pay per execution. For how serverless differs from a classic PaaS app, see [Serverless vs PaaS](./cloud-computing#serverless-vs-paas).
:::

::: danger EXAM TRAP: service type ≠ cloud model
IaaS / PaaS / SaaS are **service types** (*what* you rent). Public / private / hybrid are **cloud models** (*where* it runs and *who* can use it). You can run IaaS in a public cloud **or** a private cloud. See [Cloud models](./cloud-computing#cloud-models).
:::

::: danger EXAM TRAP: "Who is responsible for the OS?"
- **IaaS** → you.
- **PaaS / SaaS** → Microsoft.
- The **physical** host is always Microsoft, even with IaaS.
:::

## Quick self-check

1. A company wants to move 40 existing servers to Azure **without modifying them**. → *IaaS (lift-and-shift with VMs)*
2. Developers want to deploy a web app **without managing the OS**. → *PaaS (App Service)*
3. Staff need **email**, and nobody should manage servers or code. → *SaaS (Microsoft 365)*
4. For a SaaS app, who is responsible for **accounts and identities**? → *The customer*
5. A company wants cheap disaster recovery with VMs that spin up automatically only when a disaster happens. → *IaaS (IaaS-based DR, e.g. Azure Site Recovery)*
6. Analysts want managed tools to mine data and predict outcomes without managing servers. → *PaaS (analytics/BI)*
7. In the stack view, which layers does the customer manage in PaaS? → *Applications and data*

Want more? Head to the [Drill](/exam/drill?topic=service-types).
