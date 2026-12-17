---
title: 🔥 Cheat sheet
order: 0
outline: deep
---

# 🔥 Cheat sheet: the last 30 minutes

The highest-yield facts and confusions in one page.

Stuck on a word like *idempotent* or *ephemeral*? See the [📖 Exam vocabulary](./vocabulary).

## Numbers to know cold

🔴 **learn the number**: the course uses it to define the concept, and questions hinge on it. 🟡 **learn the rule or order**, not the exact digits. ⚪ **trivia**: skip it if you're short on time.

| Fact | Value | |
|---|---|:-:|
| LRS copies | **3** in one datacenter | 🔴 |
| ZRS copies | **3** across **3 availability zones** (one region) | 🔴 |
| GRS / GZRS copies | **6** (3 primary + 3 in the paired/secondary region) | 🔴 |
| Minimum days per tier | Cool **30** · Cold **90** · Archive **180** (Microsoft defines the tiers this way: "stored for at least 30 days"…). Deleting earlier costs an early-deletion fee; the exact fee maths is trivia | 🔴 |
| Availability zones per enabled region | **At least 3** | 🔴 |
| Reservation / savings plan terms | **1 or 3 years** | 🔴 |
| Archive rehydration | **Hours**, not seconds (up to ~15 h at standard priority) | 🟡 |
| SLA downtime | Each extra 9 = **10× less** downtime: 99.9% ≈ **43 min**/month, 99.99% ≈ **4.3 min**/month | 🟡 |
| Composite SLA | **Multiply** them, so the combination is **lower** than each part (99.95% × 99.99% ≈ 99.94%) | 🟡 |
| Max discounts vs pay-as-you-go | Order: **Spot (90%)** > Hybrid Benefit + reservation (80%) > **Reservations (72%)** > **Savings plan (65%)** | 🟡 |
| Region pair distance | Ideally **≥ 300 miles** (~483 km) apart | 🟡 |
| Management group depth | **6 levels** (excluding root and the subscription level) | 🟡 |
| Fault domains / update domains (availability set) | Up to **3** FD · up to **20** UD (default **5**) | 🟡 |
| Pass mark | **700** / 1000 | ℹ️ |
| Storage durability (chance your data isn't lost in a year) | LRS ≥ 11 nines · ZRS ≥ 12 nines · GRS/GZRS ≥ 16 nines. Rule: the further the copies are **spread** (datacenter → zones → second region), the more nines. LRS and ZRS both keep 3 copies. | ⚪ |
| Management groups per directory | **10,000** | ⚪ |
| VM Scale Set max instances | **1,000** (standard images) | ⚪ |
| Tags per resource | **50** | ⚪ |
| Storage account name | **3–24** chars, lowercase letters + numbers, **globally unique** | ⚪ |
| Data Box | ~**80 TB** usable per device (the number the AZ-900 module uses; next-gen devices hold 120/525 TB) | ⚪ |
| Archive tier needs | **LRS, GRS or RA-GRS**. Not available on ZRS/GZRS accounts | ⚪ |

## "Which one?" confusions

### Governance trio (+ tags)
| Tool | Answers the question | Example |
|---|---|---|
| **Azure RBAC** | **WHO** can do **WHAT** | "Give the auditors read-only access" |
| **Azure Policy** | **WHICH** resources and settings are **allowed** | "Only allow VMs in West Europe", "require a tag" |
| **Resource lock** | Stop **accidental** delete/change, **even by Owners** | "Nobody may delete the production database" |
| **Tags** | Metadata for organising and **cost reporting** | "Show costs per department" |
| **Policy → Initiative → Blueprint** | One **rule** → a **group of policies** → policies **+ RBAC + ARM templates + resource groups** (Blueprints retires Jan 31, 2027) | "Group 30 security policies" = **initiative** |

::: danger EXAM TRAP
- **Tags are NOT inherited** from the resource group or subscription by default. You need Azure Policy for that.
- **Locks ARE inherited**, and they apply to **everyone, including Owners**.
:::

### Cost tools
| Tool | Use it when… |
|---|---|
| **Pricing calculator** | "Estimate the cost of the **Azure services** I plan to deploy" (the only calculator in the current skills outline) |
| **Azure Migrate business case** | "Compare **on-premises** costs with Azure (TCO/ROI) for a migration" |
| **Microsoft Cost Management** | "Analyse **actual** spend, set **budgets** and **alerts**" |
| **Azure Advisor (Cost)** | "**Recommendations** to save money" (e.g. resize idle VMs) |

| Discount | Keyword | Scope |
|---|---|---|
| **Reservation** | 1/3-year commitment, **predictable** | VMs **and** SQL DB, Cosmos DB, Synapse, Redis, storage… |
| **Spot** | **Interruptible**, unused capacity, **no SLA** | **VMs only** (incl. scale sets) |
| **Azure Hybrid Benefit** | Reuse **on-prem licences + Software Assurance** | Windows Server, SQL Server, RHEL, SUSE |
| **Savings plan** | Fixed **hourly spend**, flexible | Compute across VM types and regions |

::: warning TCO calculator was retired in 2025
Microsoft retired the **TCO calculator** in 2025. It's been replaced by the pricing calculator and the **Azure Migrate business case**. Exam question pools can lag behind, so if an old-style question still offers it, remember that the **TCO calculator = compare on-premises costs with Azure**.
:::

### Monitoring tools
| Tool | Answers |
|---|---|
| **Azure status** | Is Azure down **anywhere in the world**? (public, global) |
| **Service Health** | Are the **services and regions I use** affected, and is there **planned maintenance**? |
| **Resource Health** | Is **my specific VM/resource** healthy? |
| **Azure Monitor** | Collect and analyse **metrics and logs**; **alerts** |
| **Log Analytics** | **Query** logs with **KQL** |
| **Application Insights** | **App** performance: response times, failures, page views (APM) |
| **Azure Advisor** | **Recommendations** in 5 categories: Reliability, Security, Performance, Operational Excellence, Cost (**R-SPOC**; "High availability" = old name of Reliability) |
| **Action group** | **Who** gets notified + **what runs** (Logic App, Function, runbook) when an alert fires. Reusable |
| **Smart detection** | Application Insights ML alert on abnormal failure rates, **no threshold** |

### Connectivity
| | VNet peering | VPN Gateway | ExpressRoute |
|---|---|---|---|
| Connects | VNet ↔ VNet | On-prem ↔ Azure (or VNet ↔ VNet) | On-prem ↔ Azure |
| Over | Microsoft backbone | **Public internet**, encrypted | **Private** connection via a provider, **not** over the internet |
| Note | **Not transitive** | Site-to-site / point-to-site | Highest reliability, speed and consistency |

### Availability
| | Protects against | Scope |
|---|---|---|
| **Availability set** | Rack (fault domain) and maintenance (update domain) failures | **One datacenter** |
| **Availability zones** | A whole **datacenter** failure | **Within a region** |
| **Region pairs** | A whole **region** failure | **Across regions** |
| **VM Scale Sets** | Load changes: **autoscale** identical VMs | Can span zones |

### Moving data
| Tool | What it is |
|---|---|
| **AzCopy** | **Command-line** copy/sync to Blob and Files (sync is **one-way**) |
| **Storage Explorer** | **GUI** app for storage (uses AzCopy under the hood) |
| **Azure File Sync** | Turns **Windows Server** into a cache of an Azure file share (**bidirectional**, cloud tiering) |
| **Azure Migrate** | Hub to **discover, assess and migrate** servers, databases and web apps |
| **Azure Data Box** | **Physical device** for huge data and slow or no network (import **and** export) |

### Identity
| | |
|---|---|
| **Authentication** | *Who are you?* Proves identity (AuthN) |
| **Authorization** | *What may you do?* Grants access (AuthZ) |
| **Entra ID** | Cloud identity service (formerly Azure AD) |
| **Entra Domain Services** | Managed **domain join, Group Policy, LDAP, Kerberos/NTLM** with **no domain controllers to manage** |
| **Conditional Access** | **If** (user, location, device, risk…) **then** (allow, block, require MFA) |
| **Entra Connect** | Syncs **on-prem Active Directory ↔ Entra ID** (hybrid identity): one account, same credentials. A **sync tool**, no domain controllers |
| **Conditional Access vs RBAC** | Two checks in a row: CA = **may you get in?** (conditions) → RBAC = **what may you do?** (role at a scope). Pass **both** |
| **Azure Key Vault** | Stores **secrets, keys, certificates** · access control, **rotation**, **auditing**. At rest = stored, in transit = moving |
| **MFA factors** | Something you **know**, **have**, **are** |
| **Zero Trust** | Verify explicitly · least privilege · **assume breach** |
| **Auth strength ladder** | Password = **bad** · + SMS/voice = **good** · + Authenticator/OATH = **better** · **passwordless** (Windows Hello for Business, Authenticator, FIDO2) = **best** |
| **OATH token** | TOTP codes. **Software**: seed generated by **Entra ID**. **Hardware**: key fob, seed pre-programmed, code every **30/60 s** |
| **External identities** | Guests = **B2B collaboration** · Teams shared channels = **B2B direct connect** · consumers = **External ID** (ex-**Azure AD B2C**) · own tenants as one = **multitenant org** |
| **JIT / JEA** | Access only **when** needed (time-limited) / only **as much** as needed: both = least privilege |
| **Defense in depth (outside → in)** | Physical → Identity & access → Perimeter → Network → Compute → Application → **Data** |

### Cloud benefits that sound alike
| | |
|---|---|
| **Scalability** | The *ability* to grow with demand: up/down (bigger **SKU**) or out/in (more instances) |
| **Elasticity** | Scales **automatically and fast** with spikes, both directions |
| **Agility** | **You** can provision or remove resources **in minutes** |
| **Fault tolerance → HA → DR** | Survives a broken **component** → keeps the **service** up → recovers from losing a whole **site** (datacenter/region) |
| **Reliability** | Recover from failure and keep working = **resiliency** + **availability** |
| **Predictability** | Cost **and** performance can be **forecast** (not necessarily fixed) |
| **DDoS tiers** | Infrastructure protection (free, default) · **Network Protection** (formerly "Standard": telemetry, alerts, rapid response) · **IP Protection** (per IP) |

### Cloud models & pricing
| | |
|---|---|
| **Public** | Scale, agility, pay-as-you-go, no *hardware* maintenance |
| **Private** | **Control**: legacy support, compliance. Single org, can be hosted by a third party |
| **Hybrid** | Public + private connected: **the right location for each app** |
| **Multi-cloud** | 2+ **public** providers (no private side needed) |
| **CapEx vs OpEx** | Up-front physical infrastructure vs pay as you go. **Cloud = OpEx** |
| **Consumption vs fixed-price** | Pay for what you use vs pay whether you use it or not (**predictable**) |
| **Economies of scale** | Huge scale gives a lower **cost per unit**, passed on as lower prices |
| **Serverless** | Provider runs the servers; event-triggered, ephemeral, pay per execution, stateless *by default* |
| **Serverless trio** | **Functions** = code · **Logic Apps** = workflow + connectors · **Event Grid** = **PUSH** events (pub/sub) |
| **PaaS vs serverless** | PaaS: more control, you configure autoscale · Serverless: less control, auto-scales, runs only when invoked |

## Always / never rules

- ✅ The customer is **always** responsible for **data, devices, accounts and identities**, even with SaaS.
- ✅ A resource is in **exactly one** resource group. Resource groups **cannot be nested**.
- ✅ Deleting a resource group **deletes everything in it**.
- ✅ A resource can be in a **different region** from its resource group.
- ✅ **Inbound** data transfer to Azure is generally **free**. **Outbound** is charged.
- ✅ Azure Policy also evaluates **existing** resources, flags non-compliant ones and can remediate some of them.
- ❌ Archive tier **can't** be set as a storage account's default tier, and its data is **offline** until rehydrated.
- ❌ Lifecycle management **can't** rehydrate out of Archive. It only tiers **down** (and deletes).
- ❌ One Azure file share can't speak **both** SMB and NFS. NFS = **Linux + premium (SSD)** only.
- ✅ RA-GRS / RA-GZRS = GRS / GZRS **+ the "read access" checkbox** in the portal: **6** redundancy names, not 4.
- ❌ Azure DNS **can't** be used to **buy** a domain name.
- ❌ VNet peering is **not transitive** (A↔B and B↔C does not give you A↔C).
- ❌ A resource lock does **not** grant or restrict *permissions*; it blocks *operations* for everyone.
- ✅ ARM templates/Bicep are **declarative** (describe *what*) **and idempotent** (deploy 3× → same result, no duplicates).
- ❌ Azure Monitor does **not** store everything in Log Analytics: **logs → Log Analytics workspace** (KQL), **metrics → separate time-series store**.
- ✅ Cloud Shell without a storage account = **ephemeral**: files are **deleted** when the session ends. Persist = **Azure Files** share.
- ❌ Azure Arc does **not** migrate servers. It **projects** them into ARM so Policy/RBAC/tags/Monitor work on them.
- ❌ Conditional Access **never grants permissions**, and RBAC **never checks location or device**.
- ❌ **Azure File Sync** syncs **files**, **Entra Connect** syncs **identities**, **cross-tenant sync** syncs users **between tenants**. Same word, three different things.
- ❌ A VM **reservation** does **not** cover the Windows licence. Add **Azure Hybrid Benefit** for that.
- ❌ The **TCO calculator** is **not** for comparing Azure regions or services (that's the pricing calculator). TCO = **on-prem vs Azure**, and it's retired.

## Deep-dive pages
- [1 · Cloud concepts](./1-cloud-concepts/)
- [2 · Architecture & services](./2-architecture-services/)
- [3 · Management & governance](./3-management-governance/)
