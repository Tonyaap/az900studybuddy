---
title: Core architectural components
order: 1
outline: deep
---

# Core architectural components of Azure

> **Skills outline:** *Describe the core architectural components of Azure* (Domain 2, Describe Azure architecture and services, 35–40%)
> - Describe Azure regions, region pairs, and sovereign regions
> - Describe availability zones
> - Describe Azure datacenters
> - Describe Azure resources and resource groups
> - Describe subscriptions
> - Describe management groups
> - Describe the hierarchy of resource groups, subscriptions, and management groups

Azure's core architecture splits into two groups:

| Physical infrastructure | Management infrastructure |
|---|---|
| Datacenters → availability zones → regions → region pairs (and sovereign regions) | Resources → resource groups → subscriptions → management groups |

## Azure datacenters

A datacenter is a facility with racks of servers and **dedicated power, cooling and networking**. It works like an on-premises datacenter, only much larger.

- **Physical buildings with thousands of servers** and other hardware, **located all over the world** and **organized into regions**.
- Designed to be **secure, reliable and efficient**. They run **multi-tenant** (many customers share the hardware, logically isolated) and use **economies of scale** to keep the cost per unit low.
- You **never pick or interact with an individual datacenter**. Datacenters are grouped into **availability zones** and **regions**, and you choose those.
- Microsoft owns the physical security of datacenters (the outermost layer of [defense-in-depth](./identity-security#defense-in-depth)).

## Geographies

An **Azure geography** is a **discrete market**, typically containing **two or more regions**, that **preserves data residency and compliance boundaries**. Examples: United States, Europe, Asia Pacific, Brazil.

- Geographies matter because of **laws and regulations**: customers with data-residency requirements can keep data within a geography.
- Geographies are **fault-tolerant to complete region failures**, through their connection to Azure's dedicated high-capacity network.

::: tip Remember: biggest → smallest
**Geography** (a market, e.g. Europe) → **region** (e.g. West Europe) → **availability zone** (zone 1, 2, 3) → **datacenter** (a building).
:::

## Regions

A **region** is a geographical area that contains **at least one, and potentially multiple, datacenters** that are close together and connected by a **low-latency network**. The official definition: *"a set of datacenters deployed within a **latency-defined perimeter** and connected through a **dedicated regional low-latency network**."*

- When you deploy most resources, you **choose a region**. That choice affects latency, price, compliance (data residency) and which features are available.
- **Not every service, VM size or storage type is available in every region.**
- Some services are **global** and **don't need a region**. Microsoft Learn names **Microsoft Entra ID, Azure Traffic Manager and Azure DNS** as examples.

::: info Keywords
"service that **doesn't require you to select a region**" → **Microsoft Entra ID, Azure DNS, Azure Traffic Manager** (and Azure Front Door).
"a specific VM size isn't available" → that SKU isn't offered **in that region**.
:::

## Availability zones

**Availability zones** are **physically separate datacenters within one Azure region**.

- Each zone is **one or more datacenters** with **independent power, cooling and networking**.
- A zone is an **isolation boundary**. If one zone goes down, the others keep working.
- Zones are connected by **high-speed, private fiber-optic networks**.
- Every **availability zone-enabled region has at least three** zones.
- **Not every region supports availability zones.**
- Running copies in several zones can **cost more** (duplicate resources, plus data transfer between zones).
- They're **tolerant to datacenter failures** through **redundancy and isolation**.

**The classic picture:** one load balancer in front of three copies of a web app, one per zone. If a whole zone (datacenter) fails, the load balancer sends traffic to the other two, and users don't notice.

<div class="sb-diagram">
  <div class="box region">
    <div class="lbl">Region: West Europe <small>availability zone-enabled region (≥ 3 zones)</small></div>
    <div class="lb">⚖️ Load balancer (zone-redundant)</div>
    <div class="fan">↙ ↓ ↘</div>
    <div class="row">
      <div class="zone"><div class="app">🌐 Web app VM</div><div><strong>Availability zone 1</strong></div><div class="dc">own datacenter(s), power, cooling, network</div></div>
      <div class="zone down"><div class="app">🌐 Web app VM</div><div><strong>Availability zone 2</strong> ❌</div><div class="dc">zone outage: traffic goes to zones 1 and 3</div></div>
      <div class="zone"><div class="app">🌐 Web app VM</div><div><strong>Availability zone 3</strong></div><div class="dc">own datacenter(s), power, cooling, network</div></div>
    </div>
  </div>
</div>

### Zonal vs zone-redundant vs non-regional services

| Category | What happens | Examples (from Microsoft Learn) |
|---|---|---|
| **Zonal** | **You pin** the resource to a **specific zone** | VMs, managed disks, IP addresses |
| **Zone-redundant** | **The platform replicates** automatically across zones | Zone-redundant storage (ZRS), SQL Database |
| **Non-regional** | Always available from Azure geographies; resilient to **zone-wide and region-wide** outages | Global services |

::: tip Remember
**Zonal = "you choose the zone."** **Zone-redundant = "Azure spreads it for you."**
:::

::: danger EXAM TRAP: an availability zone is NOT a region
- An availability zone protects against a **datacenter** failure **inside one region**.
- To survive the loss of a **whole region**, you need a **second region** (for example a region pair, or GRS/GZRS storage).
- "Availability **set**" is a different thing again: it spreads VMs across racks **inside one datacenter**. See [Availability sets](./compute#availability-sets).
:::

## Region pairs

**Most** Azure regions are paired with another region **in the same geography** (such as US, Europe or Asia) that is **at least 300 miles away** where possible. Examples: **East US ↔ West US**, **Southeast Asia ↔ East Asia**, **North Europe ↔ West Europe**.

- The purpose is **disaster recovery**: 300+ miles apart means a natural disaster or large outage is unlikely to hit both.
- **Microsoft chooses the pairs.** You can't pick or change your region's pair.

::: warning Correction: same *geography*, not same *region*
Region pairs are sometimes described as *"2 Azure regions within the same **region**"*. That should be **within the same geography**. A region can't contain another region; a **geography** (e.g. Europe) contains the two regions of a pair (North Europe ↔ West Europe).
:::

Advantages of region pairs:

| Advantage | What it means |
|---|---|
| **Prioritized recovery** | In a broad outage, **one region out of every pair is prioritized** for recovery |
| **Sequential updates** | Planned Azure updates roll out to paired regions **one region at a time** |
| **Data residency** | A pair stays **within the same geography** for compliance, **except Brazil South** |

Details that make good exam statements:

- **Most pairs are bidirectional** (East US backs up West US and vice versa).
- **Brazil South is paired one way** with **South Central US**, which is **outside its geography**. South Central US's own pair is **North Central US**, not Brazil South.
- **Newer regions may have no pair at all** (for example Italy North, Poland Central, Israel Central, Spain Central, Mexico Central). They rely on **availability zones** and other multi-region options instead.
- **Pairing doesn't make you resilient automatically.** Not every service replicates or fails over by itself. Often **you** must configure replication and recovery. GRS storage, for example, replicates to the pair automatically, but many other services don't.

::: danger EXAM TRAP: "data in a region pair always stays in the same geography"
**No. Brazil South is the exception**: its secondary (South Central US) is in the US.
:::

::: danger EXAM TRAP: "every region has a region pair"
**No.** Many newer regions are **non-paired** and use availability zones for resiliency.
:::

## Sovereign regions

**Sovereign regions** are instances of Azure **isolated from the main (public) instance of Azure**, used for compliance or legal reasons.

| Sovereign cloud | Who it's for | Key facts |
|---|---|---|
| **Azure Government** (US DoD Central, US Gov Virginia, US Gov Arizona, …) | US government agencies and their partners | **Physically and logically network-isolated**. Operated by **screened US personnel**. Extra compliance certifications |
| **Azure operated by 21Vianet** (China East, China North, …) | Customers in China | Microsoft **does not directly maintain the datacenters**. They're run through a unique partnership with **21Vianet** |

- Both are **physically and logically isolated** from public Azure. You'd use them for **compliance or legal** reasons.
- Azure Government includes regions for the **US Department of Defense (DoD)** as well as federal, state and local agencies.

::: warning Correction: "operated by special trustees"
Older material says sovereign regions are *"operated by special trustees"*. That describes the **old Microsoft Cloud Germany**, where a German **data trustee** (T-Systems) controlled access. It **closed in 2021**. Today:
- **Azure Government** is operated by **screened US persons** (Microsoft staff).
- **Azure in China** is operated by **21Vianet**, a separate company, so Microsoft doesn't run those datacenters directly.

If an exam option says "trustee", it's describing the retired German model.
:::

::: info Keywords
"US federal, state or local government", "screened US personnel" → **Azure Government**.
"Microsoft doesn't directly operate the datacenters", "China" → **Azure operated by 21Vianet**.
:::

## Resources and resource groups

A **resource** is the basic building block of Azure: anything you create, provision or deploy (a VM, a VNet, a storage account, a database, …).

A **resource group** is a **logical container** for resources. The rules:

| Rule | Detail |
|---|---|
| **A resource belongs to exactly one resource group** | Never zero, never two. You **can move** a resource to another resource group |
| **Resource groups can't be nested** | No resource group inside another resource group |
| **Deleting a resource group deletes everything inside it** | That's why it's a **lifecycle** boundary: put things that live and die together in one resource group (for example a temporary dev environment) |
| **Resources can be in a different region from their resource group** | The resource group's location only says where its **metadata** is stored. A resource group in West Europe can hold a VM in East US |
| **Access-control scope** | RBAC roles and Azure Policy assigned to a resource group are **inherited** by every resource in it |

### What does "a common lifecycle" mean?

Resources share a **lifecycle** when they're **created, updated and deleted together**: they're born together and die together. Put those in one resource group, so you can manage, monitor, secure and **delete them as one unit**. Examples:

| Resource group | What's in it | Why it shares a lifecycle |
|---|---|---|
| `rg-webshop-prod` | App Service plan, web app, Azure SQL Database, storage account, Key Vault | The production web shop: deployed, updated and eventually retired together |
| `rg-vm-jumpbox` | A VM **plus its NIC, OS disk, public IP, NSG** (and often its VNet) | A VM's supporting resources are useless without the VM. Deleting the resource group cleans up everything, with no orphaned disks or IPs left costing money |
| `rg-poc-ai-demo` | Everything for a 2-week proof of concept | When the demo is over, **one delete removes it all** |
| `rg-training-az900` | Your AZ-900 practice resources | Delete the resource group after practice and you'll never pay for something you forgot |
| `rg-network-hub` vs `rg-app-*` | Shared VNet/firewall in one group; apps in others | The **shared network outlives** individual apps, so it gets its **own** resource group |

::: tip 🖥️ See it
The [create a VM demo](./demo-create-vm) ends with a **delete experiment**: delete just the VM vs delete the resource group.
:::

::: tip Remember: the lifecycle test
Ask yourself: *"If I delete this app, should this resource go too?"* If **yes**, put it in the same resource group. If **no** (it's shared, or it lives longer), give it its own resource group.
:::

::: danger EXAM TRAP: resource group rules
- "A resource can belong to multiple resource groups" → **No**.
- "A resource group can contain another resource group" → **No**.
- "Resources in a resource group must be in the same region as the resource group" → **No**.
- "Deleting a resource group deletes the resources in it" → **Yes**.
- "Resources in a resource group can only interact with resources in the same group" → **No**: a resource group doesn't limit network communication.
:::

## Subscriptions

A **subscription** is a unit of **management, billing and scale**. Every resource lives in a resource group, and every resource group lives in **exactly one subscription**. You need an **Azure account** (an identity in Microsoft Entra ID) to have a subscription, and **one account can have multiple subscriptions**.

A subscription is two kinds of boundary:

| Boundary | Meaning |
|---|---|
| **Billing boundary** | Each subscription gets **its own invoice/billing reports**. Create separate subscriptions to separate costs (for example per department) |
| **Access control boundary** | Access policies and RBAC are applied **at the subscription level**. Create separate subscriptions to separate who can manage what |

A subscription is the **container used to provision resources in Azure**, and it's a **management boundary** for assigning Azure Policy, governance and isolation.

**Why create multiple subscriptions?** ‼️ *Know these reasons for the exam.*

| Reason | Example |
|---|---|
| **Subscription limits are reached** | Some resources have per-subscription quotas, so a very large workload needs more than one subscription |
| **Different payment methods / billing** | Department A pays by invoice, a project is paid by credit card, or costs must be invoiced separately per cost center |
| **Isolation** between **departments, projects or environments** | Separate access control for HR vs Sales, or dev/test vs production |

::: tip Remember: "LPI"
**L**imits · **P**ayment · **I**solation: the three reasons for another subscription.
:::

::: info Keywords
"separate **invoices**/costs per department" → separate **subscriptions** (a billing boundary).
"group several subscriptions and apply one policy or role to all of them" → **management group**.
:::

## Management groups

**Management groups** sit **above subscriptions**. They let you apply **Azure Policy and Azure RBAC** once and have them **inherited by all child subscriptions, resource groups and resources**. Think of a management group as a **boundary for management and the application of policy**.

::: info What does "aggregate policy and initiative assignments" mean?
- A **policy** is one rule, e.g. "only allow West Europe". An **initiative** is a **bundle of policies** assigned together, e.g. "ISO 27001 controls".
- **Aggregate** means **assign once, at a higher level, for many subscriptions at the same time**. Without management groups, you'd assign the same policy separately to each of 40 subscriptions, and might forget one. With a management group, you assign it **once** at the management group, and all 40 subscriptions (and every future subscription placed under it) **inherit** it automatically.
- So, "management groups aggregate policy and initiative assignments" = **one assignment governs many subscriptions**.
:::

| Fact | Value |
|---|---|
| Management groups per directory (Microsoft Entra tenant) | **10,000** |
| Maximum depth of the tree | **6 levels**, **not counting the root level or the subscription level** |
| Parents per management group or subscription | **Exactly one** |
| Children per management group | **Many** (management groups and/or subscriptions) |
| Top of the tree | One **root management group** per directory (display name **Tenant root group**). It can't be moved or deleted |
| New subscriptions | Default to the **root management group** (an admin can set a different *default management group* for new subscriptions) |
| Tenancy | All subscriptions in one management group must **trust the same Microsoft Entra tenant** |

::: danger EXAM TRAP: the depth limit
"Management groups can be nested up to **6** levels deep." The root level and the subscription level **don't count** toward those 6. A question saying 3, 5, 10 or "unlimited" levels is wrong.
:::

::: danger EXAM TRAP: what can go where
- A management group **can** contain other management groups (nesting is allowed).
- A **resource group can't** contain another resource group.
- A subscription has **one** parent management group; it can't belong to two.
- A **resource group can't be placed directly under a management group**. It must be in a subscription.
:::

## The hierarchy

Top-down: **management groups → subscriptions → resource groups → resources.** Each box sits inside the one above it:

<div class="sb-diagram">
  <div class="box mg">
    <div class="lbl">🏛️ Root management group <small>one per Entra tenant · "Tenant root group"</small></div>
    <div class="box mg">
      <div class="lbl">🗂️ Management group "Production" <small>boundary for policy/RBAC · up to 6 levels deep</small></div>
      <div class="row">
        <div class="box sub">
          <div class="lbl">💳 Subscription "Webshop-Prod" <small>billing + access boundary</small></div>
          <div class="row">
            <div class="box rg">
              <div class="lbl">📦 Resource group "rg-webshop" <small>common lifecycle</small></div>
              <div class="chips"><span class="chip">🌐 Web app</span><span class="chip">🗄️ SQL database</span><span class="chip">💾 Storage</span></div>
            </div>
            <div class="box rg">
              <div class="lbl">📦 Resource group "rg-vm-jumpbox"</div>
              <div class="chips"><span class="chip">🖥️ VM</span><span class="chip">💿 Disk</span><span class="chip">🔌 NIC</span><span class="chip">🌍 Public IP</span><span class="chip">🛡️ NSG</span></div>
            </div>
          </div>
        </div>
        <div class="box sub">
          <div class="lbl">💳 Subscription "HR-Prod"</div>
          <div class="box rg"><div class="lbl">📦 Resource group "rg-hr-app"</div><div class="chips"><span class="chip">🌐 App</span><span class="chip">🗄️ DB</span></div></div>
        </div>
      </div>
    </div>
    <div class="note">⬇️ A policy or role assigned at any level is <strong>inherited by everything inside it</strong>. Assign high, inherit low.</div>
  </div>
</div>

The same structure as a tree:

```text
Root management group ("Tenant root group")   ← one per Microsoft Entra tenant
│
├── Management group (e.g. "Corp")            ← up to 6 levels of MGs below the root
│   ├── Management group (e.g. "Production")
│   │   ├── Subscription A                    ← billing + access boundary
│   │   │   ├── Resource group 1              ← lifecycle container (no nesting)
│   │   │   │   ├── VM
│   │   │   │   ├── Virtual network
│   │   │   │   └── Storage account           ← each resource is in exactly ONE RG
│   │   │   └── Resource group 2
│   │   └── Subscription B
│   └── Management group (e.g. "Dev/Test")
│       └── Subscription C
└── Subscription D                            ← subscriptions can sit directly under root
```

| Level (top → bottom) | Can contain | Function |
|---|---|---|
| **Management group** | Management groups, subscriptions | **Aggregates policy and initiative assignments** (and RBAC) across many subscriptions. New subscriptions land under the root by default |
| **Subscription** | Resource groups | A **unit of management, billing and scale**, and a boundary for policy, governance and isolation |
| **Resource group** | Resources | Holds resources with a **common lifecycle**, plus an access scope |
| **Resource** | (nothing in this hierarchy) | An individual service instance (VM, VNet, storage account…) |

**Inheritance flows down.** A policy or role assigned at a management group applies to every subscription, resource group and resource underneath it. Settings assigned lower down **don't flow up**.

::: tip Remember
**"MG → Sub → RG → R": "My Silly Rabbit Rocks"**. Assign high, inherit low.
:::

## Quick self-check

1. You delete a resource group that contains three VMs and a VNet. What happens to the VMs? → *They're deleted too.*
2. Can a VM in East US belong to a resource group created in West Europe? → *Yes. An RG's location only holds metadata.*
3. Your finance team wants separate invoices for the HR and Sales departments. → *Use separate subscriptions.*
4. Your company has 40 subscriptions and needs one policy to restrict regions on all of them. → *Assign it at a management group.*
5. How many levels deep can management groups go? → *6, not counting the root or subscription level.*
6. Which region pair breaks the "same geography" rule? → *Brazil South → South Central US.*
7. A VM pinned to zone 2 is ___, while ZRS storage is ___. → *zonal; zone-redundant.*
8. Three reasons to create another subscription? → *Limits reached, different payment/billing, isolation (departments, projects, environments).*
9. Which is bigger: a geography or a region? → *Geography (a market containing 2+ regions).*
10. Who chooses your region's pair? → *Microsoft.*

Want more? Head to the [Drill](/exam/drill?topic=resource-hierarchy).
