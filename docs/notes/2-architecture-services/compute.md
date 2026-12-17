---
title: Compute & app hosting
order: 2
outline: deep
---

# Compute and application hosting

> **Skills outline:** *Describe Azure compute and networking services* (Domain 2, Describe Azure architecture and services, 35–40%)
> - Compare compute types, including containers, virtual machines, and functions
> - Describe virtual machine options, including Azure virtual machines (VMs), Azure Virtual Machine Scale Sets, availability sets, and Azure Virtual Desktop
> - Describe resources required for virtual machines
> - Describe application hosting options, including web apps, containers, and virtual machines

## Compare compute types

| | **Virtual machines** | **Containers** | **Azure Functions** |
|---|---|---|---|
| Service type | **IaaS** | PaaS-style (ACI, Container Apps) or managed orchestration (AKS) | **Serverless** (PaaS) |
| What it virtualizes | **Hardware**: each VM runs a **full guest OS** | **The OS**: containers share the host OS kernel | Nothing you see. You supply **just code** |
| OS control | **Full**: you patch and configure it | None (you choose a base image) | None |
| Start-up time | Minutes | Seconds | Milliseconds to seconds (cold start possible) |
| Scaling | Manually, or with **VM Scale Sets** | Platform-dependent; Container Apps and AKS autoscale | **Automatic**, driven by events |
| Billing | Per second **while running** (stopped-and-deallocated = no compute charge) | Per container resources/time | **Consumption: per execution and resources used**; idle = nothing |
| Best for | Lift-and-shift, custom software, full OS control, legacy apps | Portable, lightweight apps; **microservices**; "runs the same everywhere" | **Event-driven**, short-running tasks; "run code when X happens" |

::: info Keywords
- "**total control over the OS**", "install custom software", "lift and shift" → **VMs**
- "**lightweight**, portable, **microservices**", "package an app with its dependencies", "run multiple isolated apps on one host" → **containers**
- "run code **in response to an event**" (HTTP request, timer, queue message, blob upload), "pay **only when the code runs**", "no servers to manage" → **Azure Functions**
:::

**The whole compute family, from "you manage the most" to "Azure manages the most":**

<div class="sb-diagram">
  <div class="spectrum">
    <span class="chip">🖥️ <strong>VMs</strong><br><small>IaaS · full OS</small></span>
    <span class="chip">🖥️🖥️ <strong>Scale sets</strong><br><small>identical VMs, autoscale</small></span>
    <span class="chip">☸️ <strong>AKS</strong><br><small>you run the nodes</small></span>
    <span class="chip">📦 <strong>Container Apps</strong><br><small>serverless containers</small></span>
    <span class="chip">📦 <strong>ACI</strong><br><small>one container, no orchestration</small></span>
    <span class="chip">🌐 <strong>App Service</strong><br><small>PaaS web hosting</small></span>
    <span class="chip">⚡ <strong>Functions</strong><br><small>serverless code</small></span>
  </div>
  <div class="scale"><span>◀ more control, more work</span><span>less control, less work ▶</span></div>
</div>

## Azure virtual machines

Azure Virtual Machines give you **IaaS**: a virtualized server where **you control the OS and installed software**, and **you** handle patching and configuration inside the VM. In short: **compute on demand without having to buy hardware**. A VM can also act as a **container host** (you install Docker on it yourself), though the managed container services below are usually easier.

Typical use cases (from Microsoft Learn): **testing and development**, **running applications in the cloud**, **extending your datacenter to the cloud**, **disaster recovery**, **lift-and-shift migration**.

- VMs are deployed from **images**: templates that already include an OS and sometimes other software (for example a web server).
- You can resize a VM (vCPU, RAM, disks) as needs change.
- **VM size names** encode the family, vCPU count and features. In `Standard_D2s_v5`, **D** is the general-purpose family, **2** is the vCPU count, **s** means Premium SSD support and **v5** is the hardware generation. Other families: B (burstable), E (memory optimized), F (compute optimized), M (large memory), L (storage optimized), N (GPU).

### Resources required for VMs

::: tip 🖥️ See it
Click through the portal's VM wizard and watch which resources it creates: [Demo: create a VM](./demo-create-vm).
:::

When you create a VM you choose or create:

| Resource | Required? | Notes |
|---|---|---|
| **Size** (vCPU, RAM) | Yes | Picks the VM family and capacity |
| **OS disk** (managed disk) | Yes | Plus optional **data disks** (HDD/SSD types) |
| **Virtual network (VNet) + subnet** | Yes | Every VM sits in a subnet of a VNet |
| **Network interface (NIC)** | Yes | Connects the VM to the subnet and gets a **private IP** |
| **Public IP address** | **Optional** | Only if the VM must be reachable directly from the internet |
| **Network security group (NSG)** | Optional (created by default in the portal) | Inbound/outbound allow/deny rules on the NIC or subnet |

::: warning Correction: not all five are *required*
Courses often list **virtual disk, VNet, NIC, NSG and public IP** as VM resource requirements. These are the resources a VM **typically uses**, and the portal creates all five by default. But only **disk, VNet (subnet) and NIC are truly required**. The **public IP is optional**, and so is the **NSG** (strongly recommended, but a VM works without one). The exam loves "which resource is optional?" questions.
:::

::: danger EXAM TRAP: "every VM needs a public IP address"
**No.** A public IP is **optional**. A VM always has a **private** IP from its subnet. Many VMs are reachable only through a VPN, ExpressRoute, Azure Bastion or a load balancer.
:::

## Virtual Machine Scale Sets

**Virtual Machine Scale Sets** let you create and manage a group of **identical, load-balanced VMs**. **Focus: scale** (scalability, capacity).

- The number of instances can **automatically increase or decrease (autoscale)** in response to **demand or a defined schedule**.
- All instances are created from the **same base image and configuration**, so you don't have to keep many VMs consistent by hand.
- They integrate with **Azure Load Balancer** (layer 4) and **Application Gateway** (layer 7).
- They support **up to 1,000 VM instances** (with marketplace images or Azure Compute Gallery images; 600 with a managed image).
- They can spread instances across **availability zones** or **fault domains**.
- **No extra cost** for the scale set itself. You pay for the VMs, disks and networking it uses.

## Availability sets

An **availability set** groups VMs so that **a single maintenance event or hardware failure can't take them all down at once**. It works **inside one datacenter** (one region). **Focus: resiliency** (availability). It **staggers VM updates** and ensures **varied power and network connectivity**, using two mechanisms: **fault domains** and **update domains**.

<div class="sb-diagram">
  <div class="box">
    <div class="lbl">Availability set with 6 VMs <small>3 fault domains (racks) × 5 update domains</small></div>
    <div class="racks">
      <div class="rack"><div class="hw">⚡ power + 🔀 switch</div><strong>Fault domain 0</strong><div class="vm upd">VM1 · UD0 🔄</div><div class="vm">VM4 · UD3</div></div>
      <div class="rack down"><div class="hw">⚡❌ power failure</div><strong>Fault domain 1</strong><div class="vm">VM2 · UD1</div><div class="vm">VM5 · UD4</div></div>
      <div class="rack"><div class="hw">⚡ power + 🔀 switch</div><strong>Fault domain 2</strong><div class="vm">VM3 · UD2</div><div class="vm upd">VM6 · UD0 🔄</div></div>
    </div>
    <div class="note">❌ <strong>Unplanned:</strong> FD 1 loses power, so only VM2 and VM5 go down and 4 of 6 keep running.<br>🔄 <strong>Planned:</strong> Azure patches update domain 0, so only VM1 and VM6 reboot. The other UDs wait their turn (one at a time, 30 min apart). The 6th VM wraps around into UD0.</div>
  </div>
</div>

| | **Fault domain (FD)** | **Update domain (UD)** |
|---|---|---|
| Protects against | **Unplanned** hardware failure: shared **power source and network switch** (think "a rack") | **Planned maintenance**: VMs that can be **rebooted together** |
| Maximum per availability set | **Up to 3** | **Up to 20** |
| Default | VMs spread across up to 3 FDs | **5** UDs |
| Behaviour | VMs are spread across racks so one rack failure doesn't take them all down | **Only one UD is rebooted at a time**, and each gets **30 minutes to recover** before the next one starts |

- **No extra cost** for an availability set. You pay only for the VMs.
- You need **two or more VMs** in the set to qualify for the **99.95% VM SLA**.
- With 5 UDs, the **6th VM goes into the same UD as the 1st**, the 7th with the 2nd, and so on.
- An availability set **doesn't** protect against a whole **datacenter** or **region** outage. That's what [availability zones](./core-architecture#availability-zones) and region pairs are for.
- Microsoft now generally recommends **Virtual Machine Scale Sets (Flexible orchestration)** and **availability zones** for new designs. Availability sets are still on the exam.

::: tip Remember
**F**ault = **F**ailure (power/network, unplanned). **U**pdate = **U**pgrades (planned reboots).
Numbers: **3 FD, 20 UD, default 5 UD**.
:::

### Scale sets vs availability sets vs availability zones

| | **Availability set** | **VM Scale Set** | **Availability zones** |
|---|---|---|---|
| Main purpose | **Redundancy** against rack failure and planned maintenance | **Scaling** identical VMs (plus redundancy) | **Redundancy** against a **datacenter** failure |
| Protects against | Hardware/rack failure, host updates | Load spikes; instance failure | Loss of a whole zone (datacenter) |
| Scope | Within one datacenter | Within a region (optionally across zones) | Across physically separate datacenters **in one region** |
| Autoscale | **No** | **Yes** | No (it's a placement option) |
| VMs identical? | No (can differ) | **Yes** (same image/config) | No |
| SLA with 2+ VMs | 99.95% | Depends on placement | **99.99%** |

::: danger EXAM TRAP: "availability sets automatically add VMs when CPU is high"
**No. Autoscale is a Scale Set feature.** Availability sets only **place** the VMs you create yourself across fault and update domains.
:::

::: info Keywords
"**identical** VMs", "**automatically add or remove** VMs", "based on **demand** or a **schedule**", "**autoscale**" → **Virtual Machine Scale Sets** · "survive a **rack** failure or **planned maintenance**", "**fault domains / update domains**" → **availability set** · "survive the loss of a whole **datacenter**" → **availability zones** · "**spread incoming traffic** across VMs" → **Azure Load Balancer** (it adds no VMs; a scale set uses one)
:::

## Azure Virtual Desktop

**Azure Virtual Desktop (AVD)** is a **desktop and application virtualization service** that runs in Azure. It lets IT pros and **MSPs** create **Windows 10 and 11 virtual desktops** in Azure. Users access a Windows desktop or individual apps (**RemoteApp**) from almost any device and browser.

::: info What's an MSP?
**MSP = Managed Service Provider**: a company that runs IT **for other companies** (helpdesk, servers, desktops) under contract. Many small businesses don't have their own IT department and outsource it to an MSP, which can then manage Azure Virtual Desktop for all its customers.
:::

- **Multi-session**: **Windows 11 Enterprise multi-session** and **Windows 10 Enterprise multi-session** are **exclusive to AVD**. Many users share one VM, which cuts costs. Windows Server and single-session desktops are also supported.
- **Centralized security**: identity through **Microsoft Entra ID** (with MFA and Conditional Access). **Data and apps stay in Azure**, not on the local device, which reduces the risk of confidential data being left on a personal device.
- You manage only the session-host **VMs and images**. Microsoft manages the gateway and broker infrastructure.

::: info Keywords
"**VDI** (virtual desktop infrastructure)", "**multi-session Windows 11**", "virtual desktops for contractors/remote workers", "data must never be stored on users' local devices" → **Azure Virtual Desktop**. ‼️ *If you see "VDI", AVD is almost certainly the answer.*
:::

::: danger EXAM TRAP: AVD vs a plain VM with RDP
Questions often contrast "each user gets their own VM over RDP" with AVD. **Windows 11 Enterprise multi-session** (many users on one VM) is **only available in AVD**.
:::

## Containers

A **container** packages an app **with its dependencies**, but **shares the host's OS kernel** instead of carrying a full OS. Containers are **lightweight**, **start in seconds** and are **portable**. Docker is the best-known container engine.

| Service | What it is | Choose it when… |
|---|---|---|
| **Azure Container Instances (ACI)** | The **simplest, fastest** way to run a container in Azure. **PaaS**: upload a container and Azure runs it. **No VMs and no orchestration** to manage | You need to run **a single container or a simple group** quickly, for example a short task or a build agent |
| **Azure Container Apps** | **Serverless containers** with built-in **load balancing and autoscaling** (including **scale to zero**). Runs on Kubernetes under the hood, but you don't manage Kubernetes | **Microservices** or web APIs that need to scale, **without managing Kubernetes** |
| **Azure Kubernetes Service (AKS)** | A **managed Kubernetes** container **orchestration** service. Azure manages the control plane, and you manage and pay for the node VMs | **Large numbers of containers** needing full **orchestration** (rolling updates, service discovery, complex scaling) |
| *(related)* **Azure Container Registry** | Private registry that **stores** container images | Store and manage your images (it doesn't run them) |

::: info What is "orchestration"?
When you run **a few** containers, you can start them by hand. With **hundreds**, you need a system that does it for you: decide **which server** runs each container, **restart** crashed ones, **scale** the count up and down, roll out **updates** without downtime, and let containers **find each other** on the network. That automatic management is **orchestration**, and **Kubernetes** is the standard orchestrator.
- **ACI**: **no** orchestration. You run one container (or a small group), and that's it.
- **Container Apps**: orchestration **done for you, hidden**. Kubernetes runs underneath, but you never see it.
- **AKS**: **full** Kubernetes orchestration, where you control the cluster.
:::

<div class="sb-diagram">
  <div class="ladder">
    <div class="box"><div class="lbl">📦 Azure Container Instances</div>Run <strong>one container</strong> on demand. Serverless, per-second billing.<div class="note">No orchestration · simplest · fastest</div></div>
    <div class="box"><div class="lbl">📦📦 Azure Container Apps</div><strong>Microservices</strong> with autoscale (even to zero), HTTPS ingress, revisions.<div class="note">Orchestration hidden · serverless</div></div>
    <div class="box"><div class="lbl">☸️ Azure Kubernetes Service</div><strong>Full Kubernetes</strong>: you manage node pools, Azure runs the control plane.<div class="note">Full orchestration · most control</div></div>
  </div>
  <div class="scale"><span>◀ simplest</span><span>most control & complexity ▶</span></div>
</div>

### Azure Container Instances (ACI)

- Runs **Docker containers on demand** in a **managed, serverless** Azure environment.
- A solution for any scenario that can run in **isolated containers without orchestration**: a quick task, a build job, a simple app.

### Azure Container Apps

**Azure Container Apps** is the **middle option**:
- A **serverless platform for containerized apps and microservices**. You deploy containers, and Azure handles the infrastructure.
- **Built on Kubernetes** (with open-source add-ons such as KEDA for event-driven scaling and Dapr for microservices), but **you never manage the Kubernetes cluster**.
- **Autoscale**, including **scale to zero** (pay nothing when idle), plus built-in **HTTPS ingress**, **load balancing** and traffic splitting between versions.
- Choose it when: "microservices / web APIs in containers, need scaling, **don't want to manage Kubernetes**".

### Azure Kubernetes Service (AKS)

- A **hosted (managed) Kubernetes** service. **Azure handles critical tasks** such as health monitoring and maintenance of the **control plane** (the Kubernetes "masters").
- ‼️ **You pay only for the agent nodes** (the VMs that run your containers), **not for the control plane**. That's the **Free tier**.
- For **production**, choose the **Standard tier**. You pay a small hourly fee per cluster (about 10 cents an hour) and get a **financially backed uptime SLA** on the Kubernetes API server: **99.95% with availability zones, 99.9% without**.

::: info What does "financially backed SLA" mean?
An **SLA (service-level agreement)** is Microsoft's **written promise** of a minimum uptime. **"Financially backed"** means: **if Microsoft misses the promise, you get money back** as **service credits** (a discount on your bill). The **Free** AKS tier has **no** such promise, only "best effort". So for production you pay a little for **Standard**: not for extra features, but for the **guarantee**.
:::

::: info Keywords
- "run a container **quickly**, **no orchestration**", "simplest" → **ACI**
- "**orchestrate** many containers", "**Kubernetes**" → **AKS**
- "serverless containers, **scale to zero**, microservices **without managing Kubernetes**" → **Container Apps**
:::

::: tip Remember
A **microservice architecture** splits an app into small, independently deployable pieces (for example website / back-end / storage). Containers are the classic way to host microservices.
:::

## Azure Functions

**Azure Functions** is **serverless** compute that runs code **in response to events**: an HTTP request, a timer, a new queue message, a blob upload, a database change and more.

- **Event-driven**: Functions run only when **triggered**. You don't manage servers or worry about infrastructure.
- **Automatic scaling**: Azure adds instances as demand rises and **scales back down (to zero)** when demand drops.
- **Consumption billing**: on the serverless (**Consumption** / **Flex Consumption**) plans you pay **only for the time your code runs** and the resources it uses. When it's idle, you pay nothing for compute. (Premium and Dedicated/App Service plans are also available when you need always-warm instances.)
- **Stateless by default**: each execution starts fresh. For **stateful** workflows that keep context between calls, use **Durable Functions**.
- Supports many languages (C#, JavaScript/TypeScript, Python, Java, PowerShell, …).

::: danger EXAM TRAP: "Azure Functions are always stateful"
**No.** Functions are **stateless by default**. Use **Durable Functions** when you need state.
:::

## App Service

**Azure App Service** is a **PaaS** offering (HTTP-based) for building and hosting **web apps, background jobs, mobile back ends and RESTful APIs** in the language of your choice (.NET, Java, Node.js, Python, PHP, …) **without managing infrastructure**.

::: info What does "HTTP-based" mean?
**HTTP(S)** is the protocol of the web: a browser or app sends a **request to a URL** (`https://myshop.azurewebsites.net/products`) and gets a **response** back (a web page, or JSON from an API). "HTTP-based service" means App Service hosts things that are **reached over a URL and answer web requests**: websites, REST APIs and mobile back ends. It's **not** for arbitrary workloads like a game server on a custom port or a Windows service that never answers web requests. Those need a **VM** or **containers**.
:::

| App type | What it is |
|---|---|
| **Web Apps** | Host websites and web applications (ASP.NET, ASP.NET Core, Java, Ruby, Node.js, PHP, Python) on **Windows or Linux** |
| **API Apps** | Build **REST-based web APIs** in your choice of language and framework, with **full Swagger (OpenAPI) support** and the ability to **publish your API to Azure Marketplace** |
| **WebJobs** | Run a **program** (.exe, Java, PHP, Python, Node.js) or **script** (.cmd, .bat, PowerShell, Bash) **in the same context** as a web app, API app or mobile app. **Scheduled or triggered**. Typically **background tasks** that are part of your app logic (e.g. resize uploaded images every night) |
| **Mobile Apps** | Quickly build a **back end for iOS and Android apps**: store data, **authenticate users with social identity providers** (Microsoft, Google, Facebook…), **send push notifications**, and run custom back-end logic |

- Runs on **Windows and Linux**.
- **Autoscale**, **load balancing** and **high availability** are built in.
- **Automated deployments** from GitHub, Azure DevOps or any Git repo; **deployment slots** for staging.
- Microsoft manages the OS and infrastructure. You manage the app and its data.

## Application hosting options

| Requirement | Choose |
|---|---|
| Host a web app or API **without managing servers**, with built-in autoscale and CI/CD | **App Service (Web Apps)** |
| The app is **already containerized**; run a single container quickly | **Azure Container Instances** |
| Containerized **microservices** that need scaling, without managing Kubernetes | **Azure Container Apps** |
| Many containers that need **full orchestration** | **AKS** |
| Need **full control of the OS**, custom software, or a **lift-and-shift** of an existing server | **Azure Virtual Machines** (or Scale Sets to scale) |
| Small pieces of code triggered by **events**, pay per execution | **Azure Functions** |

::: danger EXAM TRAP: "App Service gives you access to the underlying OS to install drivers"
**No.** App Service is **PaaS**: Microsoft manages the OS. If you need OS-level control, use a **VM**.
:::

## Quick self-check

1. An app must automatically add identical VMs when CPU exceeds 75%. → *Virtual Machine Scale Sets*
2. Protect two VMs against a single **rack** failure and against **planned host maintenance**, at no extra cost. → *An availability set (fault domains + update domains)*
3. Max fault domains / update domains in an availability set? → *3 / 20 (default 5)*
4. Run code each time a blob is uploaded, paying only when it runs. → *Azure Functions*
5. Which VM resource is **optional**: NIC, OS disk, public IP, VNet? → *Public IP (the NSG is optional too)*
6. Give 200 call-center staff Windows 11 desktops, with several users per VM. → *Azure Virtual Desktop (multi-session)*
7. Run one container as quickly as possible with no orchestration. → *Azure Container Instances*
8. Scale sets focus on ___; availability sets focus on ___. → *scale (capacity); resiliency (availability)*
9. In AKS, what do you pay for on the Free tier? → *Only the agent nodes (the VMs). The control plane is free, but there's no SLA*
10. "The company needs a VDI solution." → *Azure Virtual Desktop*

Want more? Head to the [Drill](/exam/drill?topic=compute).
